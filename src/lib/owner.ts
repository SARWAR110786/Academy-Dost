import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { ownerDb } from "@/lib/owner-db";
import { OWNER_COOKIE, signOwner, verifyOwner } from "@/lib/owner-session";

export const sha = (value: string) => createHash("sha256").update(value).digest("hex");
const mark = (passwordHash: string) => sha(passwordHash).slice(0, 16);

export type Owner = { id: string; name: string; email: string };

export async function getOwner(): Promise<Owner | null> {
  "use cache: private";
  const token = (await cookies()).get(OWNER_COOKIE)?.value;
  const session = token ? await verifyOwner(token) : null;
  if (!session) return null;
  const owner = await ownerDb().owner.findUnique({ where: { id: session.id } });
  if (!owner?.email || !owner.password || mark(owner.password) !== session.mark) return null;
  return { id: owner.id, name: owner.name, email: owner.email };
}

export async function requireOwner(): Promise<Owner> {
  return (await getOwner()) ?? redirect("/owner/login");
}

export async function startOwnerSession(owner: { id: string; password: string }) {
  (await cookies()).set(OWNER_COOKIE, await signOwner({ id: owner.id, mark: mark(owner.password) }), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 7,
  });
}

export async function studentCounts(): Promise<Map<string, number>> {
  const rows = await ownerDb().$queryRaw<{ id: string; n: number }[]>`
    select "instituteId" as id, count(*)::int as n from "Student" where status = 'ACTIVE' group by 1`;
  return new Map(rows.map((r) => [r.id, r.n]));
}

export async function listInstitutes() {
  await requireOwner();
  await connection();
  const [institutes, counts] = await Promise.all([
    ownerDb().institute.findMany({ orderBy: { createdAt: "desc" }, include: { payments: { orderBy: { periodEnd: "desc" }, take: 1 } } }),
    studentCounts(),
  ]);
  return institutes.map((i) => ({ ...i, students: counts.get(i.id) ?? 0, paidUntil: i.payments[0]?.periodEnd ?? null }));
}

export async function readInstitute(id: string) {
  await requireOwner();
  await connection();
  const [institute, admins, counts, any] = await Promise.all([
    ownerDb().institute.findUnique({ where: { id }, include: { payments: { orderBy: { periodEnd: "desc" } } } }),
    ownerDb().user.findMany({ where: { instituteId: id, role: "ADMIN" }, orderBy: { createdAt: "asc" }, select: { id: true, name: true, email: true, status: true } }),
    studentCounts(),
    ownerDb().$queryRaw<{ n: number }[]>`select count(*)::int as n from "Student" where "instituteId" = ${id}`,
  ]);
  return institute && { ...institute, admins, students: counts.get(id) ?? 0, codeLocked: any[0].n > 0 };
}

export type InstituteState = { text: string; tone: "green" | "blue" | "red" | "gray" };

/** One plain answer to "how is this institute doing?" */
export function stateOf(i: { status: string; trialEndsAt: Date | null; paidUntil: Date | null }): InstituteState {
  const days = (d: Date) => Math.ceil((d.getTime() - Date.now()) / 86_400_000);
  if (i.status === "SUSPENDED") return { text: "Paused", tone: "gray" };
  if (i.status === "TRIAL") {
    const left = i.trialEndsAt ? days(i.trialEndsAt) : 0;
    return left > 0 ? { text: `Trial, ${left} day${left === 1 ? "" : "s"} left`, tone: "blue" } : { text: "Trial ended", tone: "red" };
  }
  if (i.paidUntil && days(i.paidUntil) <= -1) return { text: "Payment due", tone: "red" };
  return { text: "Active", tone: "green" };
}
