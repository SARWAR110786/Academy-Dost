import { connection } from "next/server";
import { db } from "@/lib/db";
import type { Role } from "@/lib/session";

type Account = {
  id: string; name: string; email: string; password: string; role: Role; status: "ACTIVE" | "INACTIVE";
  instituteId: string; instituteStatus: "TRIAL" | "ACTIVE" | "SUSPENDED";
  /** Null for the owner. A list, also an empty one, is a staff login with limits. Only filled by accountById. */
  areas: string[] | null; mayDelete: boolean | null;
};

/**
 * Finds one account before we know its institute. PostgreSQL shows exactly the row that is asked for
 * (see the policies "sign_in" in the migration) and nothing else.
 */
async function find(setting: "app.login_email" | "app.login_id", value: string): Promise<Account | null> {
  const [, rows] = await db.$transaction([
    db.$queryRaw`select set_config(${setting}, ${value}, true)`,
    db.$queryRaw<Account[]>`
      select u.id, u.name, u.email, u.password, u.role::text as role, u.status::text as status,
             u."instituteId", i.status::text as "instituteStatus", s.areas, s."mayDelete"
      from "User" u join "Institute" i on i.id = u."instituteId" left join "StaffLogin" s on s."userId" = u.id limit 2`,
  ]);
  return rows.length === 1 ? rows[0] : null;
}

export const accountByEmail = (email: string) => find("app.login_email", email);
export const accountById = (id: string) => find("app.login_id", id);

export type Match = Account & { instituteName: string; rollNo: string | null };

/** The accounts with this phone or roll number, ten at most. Only the function in the database can look for them. */
export async function accountsByNumber(kind: "phone" | "roll", value: string, institute: string): Promise<Match[]> {
  return db.$queryRaw<Match[]>`select * from sign_in_accounts(${kind}, ${value}, ${institute})`;
}

/** The public pages of an institute (admission form, student check) are found by the name in the address. */
export async function instituteBySlug(slug: string): Promise<{ id: string; name: string; code: string } | null> {
  await connection();
  const [, rows] = await db.$transaction([
    db.$queryRaw`select set_config('app.institute_slug', ${slug}, true)`,
    db.$queryRaw<{ id: string; name: string; code: string; status: string }[]>`select id, name, code, status::text as status from "Institute" limit 2`,
  ]);
  return rows.length === 1 && rows[0].status !== "SUSPENDED" ? { id: rows[0].id, name: rows[0].name, code: rows[0].code } : null;
}

/** For the login: the id of the institute with this address name or short code. */
export async function instituteBySlugOrCode(text: string): Promise<string | null> {
  const [, rows] = await db.$transaction([
    db.$queryRaw`select set_config('app.institute_slug', ${text.toLowerCase()}, true), set_config('app.institute_code', ${text.toUpperCase()}, true)`,
    db.$queryRaw<{ id: string }[]>`select id from "Institute" limit 2`,
  ]);
  return rows.length === 1 ? rows[0].id : null;
}
