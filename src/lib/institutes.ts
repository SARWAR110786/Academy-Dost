import { randomInt } from "node:crypto";
import bcrypt from "bcryptjs";
import { institutesDb } from "@/lib/institutes-db";
import { INSTITUTE_CODE_RE } from "@/lib/roll-number";
import { normalizePhone } from "@/lib/validation";

/** What the SkillTek admin portal can do here. Every action takes plain text fields and answers with plain data. */
type Input = Record<string, unknown>;
export type Answer = { error: string } | Record<string, unknown>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const text = (f: Input, k: string, max = 120) => (typeof f[k] === "string" ? (f[k] as string) : "").trim().slice(0, max);

/** Which unique value a refused insert or update hit: "code", "email", or null when it failed for another reason. */
function taken(error: unknown): "code" | "email" | null {
  const e = error as { code?: string; message?: string };
  if (e?.code !== "P2002") return null;
  const fields = /Unique constraint failed on the (?:fields?|constraint): (.*)/.exec(e.message ?? "")?.[1] ?? "";
  return /email/i.test(fields) ? "email" : /code/i.test(fields) ? "code" : null;
}

/** Easy to read out on the phone: no 0, o, 1, l or i. */
function newPassword(): string {
  const letters = "abcdefghjkmnpqrstuvwxyz23456789";
  return Array.from({ length: 3 }, () => Array.from({ length: 4 }, () => letters[randomInt(letters.length)]).join("")).join("-");
}

function readFields(f: Input) {
  const name = text(f, "name", 100);
  const code = text(f, "code", 10).toUpperCase();
  const phone = text(f, "phone", 30);
  const limit = text(f, "studentLimit", 7);
  if (name.length < 3) return "Write the institute's name.";
  if (!INSTITUTE_CODE_RE.test(code)) return "The roll number code needs 2 to 4 letters, like CA.";
  if (code === "SK") return "SK is SkillTek's code. Choose another one.";
  if (phone && !normalizePhone(phone)) return "Write a valid phone number, like 0300-1234567.";
  if (limit && !/^[1-9]\d*$/.test(limit)) return "Student limit: write a number, or leave it empty.";
  return { name, code, city: text(f, "city", 60) || null, phone: phone ? normalizePhone(phone) : null, studentLimit: limit ? Number(limit) : null };
}

async function freeSlug(name: string): Promise<string> {
  const base = name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "institute";
  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    if (!(await institutesDb().institute.findUnique({ where: { slug }, select: { id: true } }))) return slug;
  }
}

async function studentCounts(): Promise<Map<string, number>> {
  const rows = await institutesDb().$queryRaw<{ id: string; n: number }[]>`
    select "instituteId" as id, count(*)::int as n from "Student" where status = 'ACTIVE' group by 1`;
  return new Map(rows.map((r) => [r.id, r.n]));
}

async function list(): Promise<Answer> {
  const [institutes, counts] = await Promise.all([
    institutesDb().institute.findMany({ orderBy: { createdAt: "desc" }, include: { payments: { orderBy: { periodEnd: "desc" }, take: 1 } } }),
    studentCounts(),
  ]);
  return { institutes: institutes.map(({ payments, ...i }) => ({ ...i, students: counts.get(i.id) ?? 0, paidUntil: payments[0]?.periodEnd ?? null })) };
}

async function read(f: Input): Promise<Answer> {
  const id = text(f, "id");
  const [institute, admins, counts, any] = await Promise.all([
    institutesDb().institute.findUnique({ where: { id }, include: { payments: { orderBy: { periodEnd: "desc" } } } }),
    institutesDb().user.findMany({ where: { instituteId: id, role: "ADMIN" }, orderBy: { createdAt: "asc" }, select: { id: true, name: true, email: true, status: true } }),
    studentCounts(),
    institutesDb().$queryRaw<{ n: number }[]>`select count(*)::int as n from "Student" where "instituteId" = ${id}`,
  ]);
  return { institute: institute && { ...institute, admins, students: counts.get(id) ?? 0, codeLocked: any[0].n > 0 } };
}

/** Opens an institute: its settings and its first admin login, all or nothing. */
async function create(f: Input): Promise<Answer> {
  const fields = readFields(f);
  if (typeof fields === "string") return { error: fields };
  const adminName = text(f, "adminName", 80);
  const email = text(f, "email", 254).toLowerCase();
  if (adminName.length < 2) return { error: "Write the admin's name." };
  if (!EMAIL_RE.test(email)) return { error: "Write a valid email for the admin login." };
  const password = newPassword();
  try {
    const hash = await bcrypt.hash(password, 10);
    const slug = await freeSlug(fields.name);
    const institute = await institutesDb().$transaction(async (tx) => {
      const made = await tx.institute.create({ data: { ...fields, slug, status: "TRIAL", trialEndsAt: new Date(Date.now() + 14 * 86_400_000) } });
      await tx.$executeRaw`insert into "Setting" ("instituteId", "instituteName", tagline, phone, address, "paymentInstructions", "updatedAt")
        values (${made.id}, ${fields.name}, '', ${fields.phone ?? ""}, ${fields.city ?? ""}, 'Pay online or at any branch, then submit a copy of this challan to the accounts office.', now())`;
      await tx.user.create({ data: { instituteId: made.id, name: adminName, email, password: hash, role: "ADMIN" }, select: { id: true } });
      return made;
    });
    return { login: { institute: fields.name, email, password, phone: fields.phone, id: institute.id } };
  } catch (error) {
    if (taken(error) === "code") return { error: `Another institute already uses the code ${fields.code}. Choose another one.` };
    if (taken(error) === "email") return { error: "This email already has a login. Use another email." };
    throw error;
  }
}

/** A new password for an institute's admin, for when it is forgotten. */
async function resetPassword(f: Input): Promise<Answer> {
  const admin = await institutesDb().user.findFirst({ where: { id: text(f, "id"), role: "ADMIN" }, select: { id: true, email: true, instituteId: true } });
  if (!admin) return { error: "This login was not found." };
  const institute = await institutesDb().institute.findUniqueOrThrow({ where: { id: admin.instituteId } });
  const password = newPassword();
  await institutesDb().$executeRaw`update "User" set password = ${await bcrypt.hash(password, 10)}, "updatedAt" = now() where id = ${admin.id}`;
  return { login: { institute: institute.name, email: admin.email, password, phone: institute.phone, id: institute.id } };
}

async function update(f: Input): Promise<Answer> {
  const fields = readFields(f);
  if (typeof fields === "string") return { error: fields };
  const trial = text(f, "trialEndsAt", 10);
  try {
    await institutesDb().institute.update({
      where: { id: text(f, "id") },
      data: { ...fields, ...(/^\d{4}-\d{2}-\d{2}$/.test(trial) ? { trialEndsAt: new Date(`${trial}T23:59:59+05:00`) } : {}) },
    });
    return { done: "Saved." };
  } catch (error) {
    if (taken(error) === "code") return { error: `Another institute already uses the code ${fields.code}. Choose another one.` };
    if (/locked/.test(String((error as Error)?.message))) return { error: "The code cannot change after the first student." };
    throw error;
  }
}

async function setStatus(f: Input): Promise<Answer> {
  await institutesDb().institute.update({ where: { id: text(f, "id") }, data: { status: f.status === "SUSPENDED" ? "SUSPENDED" : "ACTIVE" } });
  return { done: "Saved." };
}

async function addPayment(f: Input): Promise<Answer> {
  const instituteId = text(f, "id");
  const amount = Number(text(f, "amount", 12));
  const from = new Date(`${text(f, "from", 10)}T00:00:00+05:00`);
  const to = new Date(`${text(f, "to", 10)}T23:59:59+05:00`);
  if (!Number.isFinite(amount) || amount <= 0) return { error: "Write the amount in rupees." };
  if (isNaN(+from) || isNaN(+to) || to <= from) return { error: "Check the two dates. The last day must come after the first day." };
  await institutesDb().$transaction([
    institutesDb().institutePayment.create({ data: { instituteId, amount, periodStart: from, periodEnd: to, paidAt: new Date(), method: text(f, "method", 40) || null } }),
    // The first payment ends the trial. A paused institute stays paused until it is started again.
    institutesDb().institute.updateMany({ where: { id: instituteId, status: "TRIAL" }, data: { status: "ACTIVE" } }),
  ]);
  return { done: "Payment saved." };
}

async function deletePayment(f: Input): Promise<Answer> {
  await institutesDb().institutePayment.deleteMany({ where: { id: text(f, "id") } });
  return { done: "Deleted." };
}

export const ACTIONS = new Map<string, (f: Input) => Promise<Answer>>(Object.entries({ list, read, create, resetPassword, update, setStatus, addPayment, deletePayment }));
