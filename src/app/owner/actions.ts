"use server";

import { randomInt } from "node:crypto";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import { ownerDb } from "@/lib/owner-db";
import { requireOwner, sha, startOwnerSession } from "@/lib/owner";
import { INSTITUTE_CODE_RE } from "@/lib/roll-number";
import { guard } from "@/lib/safe-action";
import { normalizePhone } from "@/lib/validation";

export type FormState = { error?: string; done?: string };
export type LoginMade = { error?: string; login?: { institute: string; email: string; password: string; phone: string | null; id: string } };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const text = (f: FormData, k: string, max = 120) => String(f.get(k) ?? "").trim().slice(0, max);
const emailOf = (f: FormData) => text(f, "email", 254).toLowerCase();
const WRONG = "The email or password is not right.";
// Compared when the email is unknown, so the answer takes the same time.
const NOBODY = "$2b$12$Vmc.5DJ5sSvAwMTix8kR5eT6SzMnccHqubU2bTELyuKGvMCzEecpu";

/** Which unique value a refused insert or update hit: "code", "email", or null when it failed for another reason. */
function taken(error: unknown): "code" | "email" | null {
  const e = error as { code?: string; message?: string };
  if (e?.code !== "P2002") return null;
  const fields = /Unique constraint failed on the (?:fields?|constraint): (.*)/.exec(e.message ?? "")?.[1] ?? "";
  return /email/i.test(fields) ? "email" : /code/i.test(fields) ? "code" : null;
}

export async function ownerLogin(_: FormState, form: FormData): Promise<FormState> {
  const email = emailOf(form);
  const password = String(form.get("password") ?? "");
  if (!email || !password) return { error: "Write your email and password." };
  try {
    const owner = await ownerDb().owner.findUnique({ where: { email } });
    const right = await bcrypt.compare(password.slice(0, 200), owner?.password ?? NOBODY);
    if (!owner?.password || !right) return { error: WRONG };
    await startOwnerSession({ id: owner.id, password: owner.password });
  } catch (error) {
    unstable_rethrow(error);
    console.error("[owner login]", error);
    return { error: "Something went wrong. Please try again in a minute." };
  }
  redirect("/owner");
}

function passwordProblem(form: FormData): string | null {
  const a = String(form.get("password") ?? "");
  if (a.length < 10 || a.length > 72) return "Use a password with 10 to 72 characters.";
  return a === String(form.get("again") ?? "") ? null : "The two passwords are not the same.";
}

/** The one-time start link: the owner chooses the email and password. After that the link is dead. */
export async function ownerStart(_: FormState, form: FormData): Promise<FormState> {
  const key = text(form, "key");
  const name = text(form, "name", 80);
  const email = emailOf(form);
  if (!key) return { error: "This link is not complete. Open the full link again." };
  if (name.length < 2) return { error: "Write your name." };
  if (!EMAIL_RE.test(email)) return { error: "Write a valid email address." };
  const problem = passwordProblem(form);
  if (problem) return { error: problem };
  const password = await bcrypt.hash(String(form.get("password")), 12);
  const where = { setupHash: sha(key), setupUntil: { gt: new Date() } };
  const found = await ownerDb().owner.findFirst({ where, select: { id: true } });
  const { count } = found
    ? await ownerDb().owner.updateMany({ where: { ...where, id: found.id }, data: { name, email, password, setupHash: null, setupUntil: null } })
    : { count: 0 };
  if (!found || count !== 1) return { error: "This link is already used or too old. Ask for a new one." };
  await startOwnerSession({ id: found.id, password });
  redirect("/owner");
}

export async function changeOwnerPassword(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireOwner();
  const owner = await ownerDb().owner.findUniqueOrThrow({ where: { id: me.id } });
  if (!(await bcrypt.compare(String(form.get("current") ?? "").slice(0, 200), owner.password ?? NOBODY))) return { error: "The current password is not right." };
  const problem = passwordProblem(form);
  if (problem) return { error: problem };
  const password = await bcrypt.hash(String(form.get("password")), 12);
  await ownerDb().owner.update({ where: { id: me.id }, data: { password } });
  await startOwnerSession({ id: me.id, password });
  return { done: "Password changed. Other devices are signed out." };
}

/** Easy to read out on the phone: no 0, o, 1, l or i. */
function newPassword(): string {
  const letters = "abcdefghjkmnpqrstuvwxyz23456789";
  return Array.from({ length: 3 }, () => Array.from({ length: 4 }, () => letters[randomInt(letters.length)]).join("")).join("-");
}

type Fields = { name: string; code: string; city: string | null; phone: string | null; studentLimit: number | null };

function readInstituteForm(form: FormData): Fields | string {
  const name = text(form, "name", 100);
  const code = text(form, "code", 10).toUpperCase();
  const phone = text(form, "phone", 30);
  const limit = text(form, "studentLimit", 7);
  if (name.length < 3) return "Write the institute's name.";
  if (!INSTITUTE_CODE_RE.test(code)) return "The roll number code needs 2 to 4 letters, like CA.";
  if (code === "SK") return "SK is SkillTek's code. Choose another one.";
  if (phone && !normalizePhone(phone)) return "Write a valid phone number, like 0300-1234567.";
  if (limit && !/^[1-9]\d*$/.test(limit)) return "Student limit: write a number, or leave it empty.";
  return { name, code, city: text(form, "city", 60) || null, phone: phone ? normalizePhone(phone) : null, studentLimit: limit ? Number(limit) : null };
}

async function freeSlug(name: string): Promise<string> {
  const base = name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "institute";
  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    if (!(await ownerDb().institute.findUnique({ where: { slug }, select: { id: true } }))) return slug;
  }
}

/** Opens an institute: its settings and its first admin login, all or nothing. */
export async function createInstitute(_: LoginMade, form: FormData): Promise<LoginMade> {
  await requireOwner();
  const fields = readInstituteForm(form);
  if (typeof fields === "string") return { error: fields };
  const adminName = text(form, "adminName", 80);
  const email = emailOf(form);
  if (adminName.length < 2) return { error: "Write the admin's name." };
  if (!EMAIL_RE.test(email)) return { error: "Write a valid email for the admin login." };
  const password = newPassword();
  try {
    const hash = await bcrypt.hash(password, 10);
    const slug = await freeSlug(fields.name);
    const institute = await ownerDb().$transaction(async (tx) => {
      const made = await tx.institute.create({ data: { ...fields, slug, status: "TRIAL", trialEndsAt: new Date(Date.now() + 14 * 86_400_000) } });
      await tx.$executeRaw`insert into "Setting" ("instituteId", "instituteName", tagline, phone, address, "paymentInstructions", "updatedAt")
        values (${made.id}, ${fields.name}, '', ${fields.phone ?? ""}, ${fields.city ?? ""}, 'Pay online or at any branch, then submit a copy of this challan to the accounts office.', now())`;
      await tx.user.create({ data: { instituteId: made.id, name: adminName, email, password: hash, role: "ADMIN" }, select: { id: true } });
      return made;
    });
    revalidatePath("/owner", "layout");
    return { login: { institute: fields.name, email, password, phone: fields.phone, id: institute.id } };
  } catch (error) {
    const t = taken(error);
    if (t === "code") return { error: `Another institute already uses the code ${fields.code}. Choose another one.` };
    if (t === "email") return { error: "This email already has a login. Use another email." };
    console.error("[owner] new institute", error);
    return { error: "It could not be saved. Nothing was added. Please try again." };
  }
}

/** A new password for an institute's admin, for when it is forgotten. */
export async function resetAdminPassword(_: LoginMade, form: FormData): Promise<LoginMade> {
  await requireOwner();
  const admin = await ownerDb().user.findFirst({ where: { id: text(form, "id"), role: "ADMIN" }, select: { id: true, email: true, instituteId: true } });
  if (!admin) return { error: "This login was not found." };
  const institute = await ownerDb().institute.findUniqueOrThrow({ where: { id: admin.instituteId } });
  const password = newPassword();
  await ownerDb().$executeRaw`update "User" set password = ${await bcrypt.hash(password, 10)}, "updatedAt" = now() where id = ${admin.id}`;
  return { login: { institute: institute.name, email: admin.email, password, phone: institute.phone, id: institute.id } };
}

export async function updateInstitute(_: FormState, form: FormData): Promise<FormState> {
  await requireOwner();
  const fields = readInstituteForm(form);
  if (typeof fields === "string") return { error: fields };
  const trial = text(form, "trialEndsAt", 10);
  try {
    await ownerDb().institute.update({
      where: { id: text(form, "id") },
      data: { ...fields, ...(/^\d{4}-\d{2}-\d{2}$/.test(trial) ? { trialEndsAt: new Date(`${trial}T23:59:59+05:00`) } : {}) },
    });
  } catch (error) {
    if (taken(error) === "code") return { error: `Another institute already uses the code ${fields.code}. Choose another one.` };
    if (/locked/.test(String((error as Error)?.message))) return { error: "The code cannot change after the first student." };
    console.error("[owner] edit institute", error);
    return { error: "It could not be saved. Please try again." };
  }
  revalidatePath("/owner", "layout");
  return { done: "Saved." };
}

export async function setInstituteStatus(form: FormData) {
  return guard(async () => {
    await requireOwner();
    const status = form.get("status") === "SUSPENDED" ? "SUSPENDED" : "ACTIVE";
    await ownerDb().institute.update({ where: { id: text(form, "id") }, data: { status } });
    revalidatePath("/owner", "layout");
  });
}

export async function addPayment(_: FormState, form: FormData): Promise<FormState> {
  await requireOwner();
  const instituteId = text(form, "id");
  const amount = Number(text(form, "amount", 12));
  const from = new Date(`${text(form, "from", 10)}T00:00:00+05:00`);
  const to = new Date(`${text(form, "to", 10)}T23:59:59+05:00`);
  if (!Number.isFinite(amount) || amount <= 0) return { error: "Write the amount in rupees." };
  if (isNaN(+from) || isNaN(+to) || to <= from) return { error: "Check the two dates. The last day must come after the first day." };
  await ownerDb().$transaction([
    ownerDb().institutePayment.create({ data: { instituteId, amount, periodStart: from, periodEnd: to, paidAt: new Date(), method: text(form, "method", 40) || null } }),
    // The first payment ends the trial. A paused institute stays paused until the owner starts it again.
    ownerDb().institute.updateMany({ where: { id: instituteId, status: "TRIAL" }, data: { status: "ACTIVE" } }),
  ]);
  revalidatePath("/owner", "layout");
  return { done: "Payment saved." };
}

export async function deletePayment(form: FormData) {
  return guard(async () => {
    await requireOwner();
    await ownerDb().institutePayment.deleteMany({ where: { id: text(form, "id") } });
    revalidatePath("/owner", "layout");
  });
}
