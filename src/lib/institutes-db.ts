import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const g = globalThis as unknown as { institutesDb?: InstanceType<typeof PrismaClient> };

/**
 * The connection that manages institutes, with the role academydost_owner. PostgreSQL lets it manage institutes and
 * their admin logins and count students. It cannot read students, teachers, fees or results.
 */
export function institutesDb() {
  return (g.institutesDb ??= new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.OWNER_DATABASE_URL as string, max: 3 }) }));
}
