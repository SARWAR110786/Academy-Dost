import { AsyncLocalStorage } from "node:async_hooks";
import { connection } from "next/server";
import type { Prisma } from "@/generated/prisma/client";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { mustBeOpen } from "@/lib/my-plan";

const WRITES = /^(create|update|upsert|delete)/;

const chosen = new AsyncLocalStorage<string>();

/** Runs `work` for one institute. For public pages, where nobody is signed in. */
export function asInstitute<T>(instituteId: string, work: () => Promise<T>): Promise<T> {
  // Awaited in here, because Prisma sends a query only when somebody waits for it.
  return chosen.run(instituteId, async () => await work());
}

/** The institute of this request. Without one nothing is read or written. */
export async function currentInstituteId(): Promise<string> {
  const id = chosen.getStore() ?? (await getSession())?.instituteId;
  if (!id) throw new Error("No institute for this request");
  // Rows are read when somebody opens the page, never while Next.js prepares pages ahead.
  await connection();
  return id;
}

/**
 * The database as one institute sees it. Every query first tells PostgreSQL which institute is asking, for that query
 * only, and row level security does the rest. A forgotten filter can therefore never show another institute's data.
 */
export const prisma = db.$extends({
  query: {
    async $allOperations({ operation, args, query }) {
      const id = await currentInstituteId();
      if (WRITES.test(operation)) await mustBeOpen(id);
      const [, result] = await db.$transaction([
        db.$queryRaw`select set_config('app.institute_id', ${id}, true)`,
        query(args) as Prisma.PrismaPromise<unknown>,
      ]);
      return result;
    },
  },
  // Same types as before. For several writes together use inTransaction, which also names the institute.
}) as unknown as Omit<typeof db, "$transaction">;

/** Several writes that succeed or fail together, in order. */
export async function inTransaction<T>(steps: (tx: Prisma.TransactionClient) => Prisma.PrismaPromise<T>[]): Promise<T[]> {
  const id = await currentInstituteId();
  await mustBeOpen(id);
  return db.$transaction(async (tx) => {
    await tx.$queryRaw`select set_config('app.institute_id', ${id}, true)`;
    const done: T[] = [];
    for (const step of steps(tx)) done.push(await step);
    return done;
  }, { timeout: 30_000 });
}

/** Work that must read and write together, like taking the last seat of a batch: rows locked here wait for each other. */
export async function lockedTransaction<T>(work: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T> {
  const id = await currentInstituteId();
  await mustBeOpen(id);
  return db.$transaction(async (tx) => {
    await tx.$queryRaw`select set_config('app.institute_id', ${id}, true)`;
    return work(tx);
  }, { timeout: 30_000 });
}
