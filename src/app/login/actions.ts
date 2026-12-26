"use server";

import bcrypt from "bcryptjs";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { accountByEmail, accountsByNumber, instituteBySlugOrCode, type Match } from "@/lib/account";
import { requestHost, siteOfHost } from "@/lib/site-address";
import { readSignInName } from "@/lib/sign-in-name";
import { SESSION_COOKIE, signSession, homeForRole } from "@/lib/auth";
import { isLimited, rateLimit } from "@/lib/rate-limit";

// Compared when nobody is found, so the answer takes the same time and does not tell which accounts exist.
const NOBODY = "$2b$10$lt.QxcGx3T/22INqEEb0eOnpE4puLvJzViUpgmLcLcW0nEAGyf2.q";

const WRONG = "The number, email or password is not right. Please check and try again.";

export type LoginState = { error?: string; redirectTo?: string; needInstitute?: boolean; choose?: { id: string; name: string; detail: string }[] };

export async function loginAction(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  let result: LoginState;
  try {
    result = await doLogin(formData);
  } catch (err) {
    console.error("[login] unexpected error:", err);
    // Never echo internal error details (DB hosts, stack info) to the browser.
    return {
      error: "Something went wrong signing you in. Please try again shortly.",
    };
  }
  if (result.redirectTo) {
    redirect(result.redirectTo);
  }
  return result;
}

async function doLogin(formData: FormData): Promise<LoginState> {
  const typed = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  // From the institute's own login link, or typed as a short code.
  const site = siteOfHost(await requestHost());
  const institute = site || String(formData.get("institute") ?? "").trim();
  const chosen = String(formData.get("account") ?? "");

  if (!typed || !password) {
    return { error: "Please enter your email, phone or roll number, and your password." };
  }
  // bcrypt only uses the first 72 bytes; cap input to avoid wasted CPU.
  if (typed.length > 254 || password.length > 200 || institute.length > 80) {
    return { error: WRONG };
  }

  const name = readSignInName(typed);
  // "0001" exists in many institutes. "CA-26-001-01" says by itself which one it is.
  if (name.kind === "roll" && !institute && !/^[A-Z]{2,4}-/.test(name.value)) {
    return { needInstitute: true, error: "Please also write your institute's code. Your office can tell you." };
  }

  // Stops programs that guess passwords. Only wrong tries count, so nobody who knows the password waits.
  const ip = ((await headers()).get("x-forwarded-for") ?? "").split(",")[0].trim();
  const who = name.kind === "roll" ? `${institute.toLowerCase()}:${name.value}` : name.value;
  const limits: [string, number][] = [[`login:${who}:${ip}`, 10], [`login:${who}`, 100], [`login-ip:${ip}`, 200]];
  if (limits.some(([key, max]) => isLimited(key, max))) {
    return { error: "Too many wrong tries. Please wait 10 minutes, or ask your office for a new password." };
  }

  let found: Match[];
  if (name.kind === "email") {
    const user = await accountByEmail(name.value);
    const here = user && institute ? await instituteBySlugOrCode(institute) : null;
    found = user && (!institute || here === user.instituteId) ? [{ ...user, instituteName: "", rollNo: null }] : [];
  } else {
    found = await accountsByNumber(name.kind, name.value, institute);
  }
  // Always at least one comparison, so the time does not tell whether the account exists.
  const right = await Promise.all((found.length ? found : [null]).map((u) => bcrypt.compare(password, u?.password ?? NOBODY)));
  const mine = found.filter((u, n) => right[n] && u.status === "ACTIVE");
  if (mine.length === 0) {
    for (const [key, max] of limits) rateLimit(key, max, 600_000);
    return { error: WRONG, needInstitute: name.kind === "roll" && Boolean(institute) };
  }

  // Brothers and sisters often share one phone: the names are shown only after the password is right.
  const user = mine.length === 1 ? mine[0] : mine.find((u) => u.id === chosen);
  if (!user) {
    const many = new Set(mine.map((u) => u.instituteId)).size > 1;
    return { choose: mine.map((u) => ({ id: u.id, name: u.name, detail: [u.rollNo ? `Roll no ${u.rollNo}` : u.role === "ADMIN" ? "Office" : "Teacher", many ? u.instituteName : ""].filter(Boolean).join(", ") })) };
  }

  if (user.instituteStatus === "SUSPENDED") {
    return { error: "This institute's account is paused. Please ask your office to contact Academy Dost." };
  }

  const token = await signSession({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    instituteId: user.instituteId,
    site,
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return { redirectTo: homeForRole(user.role) };
}
