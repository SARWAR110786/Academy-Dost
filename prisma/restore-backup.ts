// Puts a backup file into an EMPTY database that already has the tables (npm run db:deploy).
//   DIRECT_URL="postgresql://..." npx tsx prisma/restore-backup.ts academydost-....jsonl.gz
import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";
import { createGunzip } from "node:zlib";
import { Client } from "pg";

async function main() {
  const rows = new Map<string, string[]>();
  let counts: Record<string, number> | null = null;
  for await (const text of createInterface({ input: createReadStream(process.argv[2]).pipe(createGunzip()), crlfDelay: Infinity })) {
    const v = JSON.parse(text);
    if (Array.isArray(v)) { const list = rows.get(v[0]) ?? []; list.push(v[1]); rows.set(v[0], list); } else counts = v.counts;
  }
  if (!counts) throw new Error("This backup file is not complete.");
  const db = new Client({ connectionString: process.env.DIRECT_URL });
  await db.connect();
  if ((await db.query('select 1 from "Institute" limit 1')).rowCount) throw new Error("This database already has institutes. Nothing was changed.");
  // Tables that others point to come first.
  const links = (await db.query<{ a: string; b: string }>("select r.relname a, f.relname b from pg_constraint c join pg_class r on r.oid = c.conrelid join pg_class f on f.oid = c.confrelid where c.contype = 'f' and r.oid <> f.oid")).rows;
  const order: string[] = [];
  const add = (t: string) => { if (order.includes(t)) return; for (const l of links) if (l.a === t) add(l.b); order.push(t); };
  Object.keys(counts).forEach(add);
  await db.query("begin");
  await db.query('delete from "Plan"'); // the three plans come from the backup
  await db.query('alter table "Student" disable trigger user'); // the students were already counted
  for (const t of order) {
    const list = rows.get(t) ?? [];
    if (list.length !== counts[t]) throw new Error(`${t}: ${list.length} rows, expected ${counts[t]}`);
    for (const r of list) await db.query(`insert into "${t}" select * from json_populate_record(null::"${t}", $1)`, [r]);
    console.log(t, list.length);
  }
  await db.query("set constraints all immediate"); // every link is checked now
  await db.query('alter table "Student" enable trigger user');
  await db.query("commit");
  await db.end();
}

main().catch((e) => { console.error(e.message ?? e); process.exit(1); });
