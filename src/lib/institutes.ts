import { randomInt } from "node:crypto";
import bcrypt from "bcryptjs";
import { institutesDb } from "@/lib/institutes-db";
import { INSTITUTE_CODE_RE } from "@/lib/roll-number";
import { forgetPlan } from "@/lib/my-plan";
import { addMonths, leaving, subscription, upgradePrice, type PlanRow, type SubscriptionInput } from "@/lib/subscription";
import { RESERVED, SITE_NAME } from "@/lib/site-address";
import { normalizePhone } from "@/lib/validation";

/** What the SkillTek admin portal can do here. Every action takes plain text fields and answers with plain data. */
type Input = Record<string, unknown>;
export type Answer = { error: string } | Record<string, unknown>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const text = (f: Input, k: string, max = 120) => (typeof f[k] === "string" ? (f[k] as string) : "").trim().slice(0, max);

/** Which unique value a refused insert or update hit: "code", "email", or null when it failed for another reason. */
function taken(error: unknown): "code" | "email" | "slug" | null {
  const e = error as { code?: string; message?: string };
  if (e?.code !== "P2002") return null;
  const fields = /Unique constraint failed on the (?:fields?|constraint): (.*)/.exec(e.message ?? "")?.[1] ?? "";
  return /email/i.test(fields) ? "email" : /code/i.test(fields) ? "code" : /slug/i.test(fields) ? "slug" : null;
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
  const planId = text(f, "planId", 20) || null;
  return { name, code, planId, city: text(f, "city", 60) || null, phone: phone ? normalizePhone(phone) : null, studentLimit: limit ? Number(limit) : null };
}

/** The name in the web address: easytech in easytech.theskilltek.com. */
function readSlug(f: Input): string | { error: string } {
  const slug = text(f, "slug", 40).toLowerCase();
  if (!SITE_NAME.test(slug)) return { error: "Web address: 3 to 40 letters, numbers or -, like cityacademy." };
  if (RESERVED.has(slug)) return { error: `The address ${slug} is used by SkillTek. Choose another one.` };
  return slug;
}

async function freeSlug(name: string): Promise<string> {
  const base = name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "institute";
  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    if (!RESERVED.has(slug) && !(await institutesDb().institute.findUnique({ where: { slug }, select: { id: true } }))) return slug;
  }
}

async function studentCounts(): Promise<Map<string, number>> {
  const rows = await institutesDb().$queryRaw<{ id: string; n: number }[]>`
    select "instituteId" as id, count(*)::int as n from "Student" where status = 'ACTIVE' group by 1`;
  return new Map(rows.map((r) => [r.id, r.n]));
}

const plans = () => institutesDb().plan.findMany({ orderBy: { position: "asc" } }) as Promise<PlanRow[]>;

async function list(): Promise<Answer> {
  const [institutes, counts, all] = await Promise.all([institutesDb().institute.findMany({ include: { payments: true } }), studentCounts(), plans()]);
  const rows = institutes.map(({ payments, ...i }) => {
    const students = counts.get(i.id) ?? 0;
    const paidUntil = payments.length ? new Date(Math.max(...payments.map((p) => +p.periodEnd))) : null;
    return { ...i, students, paidUntil, sub: subscription({ ...i, payments, plans: all, students }) };
  });
  // Who ends first comes first. Paused institutes and those without an end come last.
  const rank = (r: (typeof rows)[number]) => (r.status === "SUSPENDED" ? Infinity : r.sub.expiresAt ? +r.sub.expiresAt : Number.MAX_SAFE_INTEGER);
  return { plans: all, institutes: rows.sort((a, b) => (rank(a) === rank(b) ? a.name.localeCompare(b.name) : rank(a) - rank(b))) };
}

async function read(f: Input): Promise<Answer> {
  const id = text(f, "id");
  const [institute, admins, counts, any, all] = await Promise.all([
    institutesDb().institute.findUnique({ where: { id }, include: { payments: { orderBy: [{ periodEnd: "desc" }, { periodStart: "desc" }] } } }),
    institutesDb().user.findMany({ where: { instituteId: id, role: "ADMIN" }, orderBy: { createdAt: "asc" }, select: { id: true, name: true, email: true, status: true } }),
    studentCounts(),
    institutesDb().$queryRaw<{ n: number }[]>`select count(*)::int as n from "Student" where "instituteId" = ${id}`,
    plans(),
  ]);
  if (!institute) return { institute: null };
  const students = counts.get(id) ?? 0;
  const input = { ...institute, plans: all, students };
  const sub = subscription(input);
  const bigger = all.filter((p) => sub.plan && p.position > sub.plan.position).map((p) => ({ id: p.id, name: p.name, price: upgradePrice(input, p) })).filter((p) => p.price !== null);
  return { plans: all, institute: { ...institute, admins, students, codeLocked: any[0].n > 0, sub, bigger, leaving: institute.cancelledAt ? null : leaving(input) } };
}

/** One institute with everything its plan is worked out from. */
async function planInput(id: string): Promise<SubscriptionInput | null> {
  const [institute, counts, all] = await Promise.all([institutesDb().institute.findUnique({ where: { id }, include: { payments: true } }), studentCounts(), plans()]);
  return institute && { ...institute, plans: all, students: counts.get(id) ?? 0 };
}

/** A bigger plan in the middle of the paid time: the difference for the days that are left is saved as a payment. */
async function upgrade(f: Input): Promise<Answer> {
  const id = text(f, "id");
  const input = await planInput(id);
  const to = input?.plans.find((p) => p.id === text(f, "planId", 20));
  const price = input && to && upgradePrice(input, to);
  if (!input || !to || typeof price !== "number") return { error: "This upgrade is not possible now. Save a payment first." };
  const now = new Date();
  const end = new Date(Math.max(...input.payments.filter((p) => p.periodStart <= now && p.periodEnd >= now).map((p) => +p.periodEnd)));
  await institutesDb().$transaction([
    institutesDb().institutePayment.create({ data: { instituteId: id, amount: price, periodStart: now, periodEnd: end, paidAt: now, planId: to.id, method: text(f, "method", 40) || `Upgrade to ${to.name}` } }),
    institutesDb().institute.update({ where: { id }, data: { planId: to.id, studentLimit: null } }),
  ]);
  forgetPlan(id);
  return { done: `Moved to ${to.name}.` };
}

async function cancel(f: Input): Promise<Answer> {
  const id = text(f, "id");
  const input = await planInput(id);
  if (!input || input.cancelledAt) return { error: "This plan is already cancelled." };
  const { endsAt, refund } = leaving(input);
  await institutesDb().institute.update({ where: { id }, data: { cancelledAt: new Date(), endsAt, refundDue: refund } });
  forgetPlan(id);
  return { done: "Cancelled." };
}

async function keep(f: Input): Promise<Answer> {
  const id = text(f, "id");
  await institutesDb().institute.update({ where: { id }, data: { cancelledAt: null, endsAt: null, refundDue: null } });
  forgetPlan(id);
  return { done: "The plan goes on." };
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
      const made = await tx.institute.create({ data: { ...fields, slug, status: "TRIAL", trialEndsAt: addMonths(new Date(), 1) } });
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
  const slug = "slug" in f ? readSlug(f) : null;
  if (slug && typeof slug === "object") return slug;
  // An older SkillTek page does not send the plan. Then the plan stays as it is.
  const { planId, studentLimit, ...rest } = fields;
  try {
    await institutesDb().institute.update({
      where: { id: text(f, "id") },
      data: { ...rest, ...(slug ? { slug, addressLive: f.addressLive === "yes" } : {}), ...("planId" in f ? { planId, studentLimit: null } : { studentLimit }), ...(/^\d{4}-\d{2}-\d{2}$/.test(trial) ? { trialEndsAt: new Date(`${trial}T23:59:59+05:00`) } : {}) },
    });
    forgetPlan(text(f, "id"));
    return { done: "Saved." };
  } catch (error) {
    if (taken(error) === "code") return { error: `Another institute already uses the code ${fields.code}. Choose another one.` };
    if (taken(error) === "slug") return { error: "Another institute already uses this web address. Choose another one." };
    if (/locked/.test(String((error as Error)?.message))) return { error: "The code cannot change after the first student." };
    throw error;
  }
}

async function setStatus(f: Input): Promise<Answer> {
  const id = text(f, "id");
  // Without a payment an institute goes back to its free trial. It never becomes a paying one by itself.
  const status = f.status === "SUSPENDED" ? "SUSPENDED" : (await institutesDb().institutePayment.count({ where: { instituteId: id } })) ? "ACTIVE" : "TRIAL";
  await institutesDb().institute.update({ where: { id }, data: { status } });
  forgetPlan(id);
  return { done: "Saved." };
}

async function addPayment(f: Input): Promise<Answer> {
  const instituteId = text(f, "id");
  const amount = Number(text(f, "amount", 12));
  const from = new Date(`${text(f, "from", 10)}T00:00:00+05:00`);
  const to = new Date(`${text(f, "to", 10)}T23:59:59+05:00`);
  if (!Number.isFinite(amount) || amount <= 0) return { error: "Write the amount in rupees." };
  if (isNaN(+from) || isNaN(+to) || to <= from) return { error: "Check the two dates. The last day must come after the first day." };
  const now = await institutesDb().institute.findUnique({ where: { id: instituteId }, select: { planId: true, cancelledAt: true } });
  if (!now) return { error: "This institute was not found." };
  if (now.cancelledAt) return { error: "This plan is cancelled. Press Keep the plan first." };
  await institutesDb().$transaction([
    institutesDb().institutePayment.create({ data: { instituteId, amount, periodStart: from, periodEnd: to, paidAt: new Date(), planId: now.planId, method: text(f, "method", 40) || null } }),
    // The first payment ends the trial. A paused institute stays paused until it is started again.
    institutesDb().institute.updateMany({ where: { id: instituteId, status: "TRIAL" }, data: { status: "ACTIVE" } }),
  ]);
  forgetPlan(instituteId);
  return { done: "Payment saved." };
}

async function deletePayment(f: Input): Promise<Answer> {
  const id = text(f, "id");
  const gone = await institutesDb().institutePayment.findUnique({ where: { id }, select: { instituteId: true } });
  await institutesDb().institutePayment.deleteMany({ where: { id } });
  if (gone) forgetPlan(gone.instituteId);
  return { done: "Deleted." };
}

export const ACTIONS = new Map<string, (f: Input) => Promise<Answer>>(Object.entries({ list, read, create, resetPassword, update, setStatus, addPayment, deletePayment, upgrade, cancel, keep }));
