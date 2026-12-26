import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = globalThis as unknown as { db?: InstanceType<typeof PrismaClient> };

function createClient() {
  return new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL as string }),
    // When a whole class opens a quiz together, they wait in line instead of getting an error after two seconds.
    transactionOptions: { maxWait: 30_000, timeout: 30_000 },
  });
}

/**
 * The bare connection. On its own it sees no rows, because PostgreSQL does not know which institute is asking.
 * Only sign-in (lib/account.ts) and lib/prisma.ts use it. Everything else uses `prisma`.
 */
export const db = globalForPrisma.db ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.db = db;
