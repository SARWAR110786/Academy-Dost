import { createHmac } from "node:crypto";
import { createWriteStream } from "node:fs";
import { mkdir, readdir, rename, rm, stat } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { once } from "node:events";
import { createGzip } from "node:zlib";
import { Client } from "pg";

/**
 * The daily backup: every table, one row per line, in a packed file on the hosting account, outside the website folder,
 * so no web address opens it. Hostinger's own daily account backup then keeps a second copy.
 * `prisma/restore-backup.ts` puts a file back into an empty database.
 */
const FOLDER = process.env.BACKUP_DIR || path.join(homedir(), "academydost-backups");
const KEEP = 30;
const EVERY = 20 * 3600_000;
const NAME = /^academydost-[\dT-]+\.jsonl\.gz$/;

/** The backup's own database login. Its password is made from AUTH_SECRET, so there is no extra setting to keep. */
function backupUrl(): string {
  const secret = process.env.AUTH_SECRET;
  const url = new URL(process.env.DATABASE_URL as string);
  if (!secret) throw new Error("AUTH_SECRET is not set.");
  url.username = url.username.replace("academydost_app", "academydost_backup");
  url.password = createHmac("sha256", secret).update("academydost-backup-login-v1").digest("base64url");
  return url.toString();
}

async function files() {
  await mkdir(FOLDER, { recursive: true, mode: 0o700 });
  return (await readdir(FOLDER)).filter((f) => NAME.test(f)).sort();
}

async function write(): Promise<void> {
  const name = `academydost-${new Date().toISOString().slice(0, 19).replace(/:/g, "-")}.jsonl.gz`;
  const half = path.join(FOLDER, `.${name}.part`);
  const db = new Client({ connectionString: backupUrl(), connectionTimeoutMillis: 15_000 });
  await db.connect();
  try {
    const zip = createGzip();
    const file = createWriteStream(half, { mode: 0o600 });
    const closed = once(file, "close");
    zip.pipe(file);
    const line = async (value: unknown) => { if (!zip.write(`${JSON.stringify(value)}\n`)) await once(zip, "drain"); };
    // One moment in time for all tables.
    await db.query("begin transaction isolation level repeatable read read only");
    const tables = (await db.query<{ t: string }>("select tablename as t from pg_tables where schemaname = 'public' and tablename <> '_prisma_migrations' order by 1")).rows.map((r) => r.t);
    const counts: Record<string, number> = {};
    for (const table of tables) {
      counts[table] = 0;
      await db.query(`declare rows no scroll cursor for select to_json(x)::text as r from "${table}" x`);
      for (;;) {
        // Few at a time, because uploaded files are rows too.
        const { rows } = await db.query<{ r: string }>("fetch 20 from rows");
        for (const { r } of rows) await line([table, r]);
        counts[table] += rows.length;
        if (rows.length < 20) break;
      }
      await db.query("close rows");
    }
    await db.query("commit");
    // A file without this last line is not complete.
    await line({ done: true, counts });
    zip.end();
    await closed;
    await rename(half, path.join(FOLDER, name));
  } finally {
    await db.end().catch(() => {});
    await rm(half, { force: true });
  }
}

let running: Promise<void> | null = null;

/** Makes a backup when the last one is older than 20 hours. Safe to call at any time, by anybody. */
export async function backup(): Promise<"made" | "not needed yet"> {
  const last = (await files()).at(-1);
  if (last && Date.now() - (await stat(path.join(FOLDER, last))).mtimeMs < EVERY) return "not needed yet";
  await (running ??= write().finally(() => { running = null; }));
  for (const old of (await files()).slice(0, -KEEP)) await rm(path.join(FOLDER, old), { force: true });
  return "made";
}
