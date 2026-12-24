import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const g = globalThis as unknown as { ownerDb?: InstanceType<typeof PrismaClient> };

/**
 * The owner page's own connection, with the role academydost_owner. PostgreSQL lets it manage institutes and their
 * admin logins and count students. It cannot read students, teachers, fees or results.
 */
export function ownerDb() {
  return (g.ownerDb ??= new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.OWNER_DATABASE_URL as string, max: 3 }) }));
}
