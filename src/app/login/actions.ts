"use server";

import bcrypt from "bcryptjs";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { accountByEmail } from "@/lib/account";
import { SESSION_COOKIE, signSession, homeForRole } from "@/lib/auth";
import { isLimited, rateLimit } from "@/lib/rate-limit";

// Compared when the email is unknown, so the answer takes the same time and does not tell which emails exist.
const NOBODY = "$2b$10$lt.QxcGx3T/22INqEEb0eOnpE4puLvJzViUpgmLcLcW0nEAGyf2.q";

export type LoginState = { error?: string; redirectTo?: string };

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
  const email = String(formData.get("email") ?? "")
    .toLowerCase()
    .trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Please enter your email and password." };
  }
  // bcrypt only uses the first 72 bytes; cap input to avoid wasted CPU.
  if (email.length > 254 || password.length > 200) {
    return { error: "Invalid email or password." };
  }

  // Stops programs that guess passwords. Only wrong tries count, so nobody who knows the password waits.
  const ip = ((await headers()).get("x-forwarded-for") ?? "").split(",")[0].trim();
  const here = `login:${email}:${ip}`;
  const anywhere = `login:${email}`;
  if (isLimited(here, 10) || isLimited(anywhere, 100)) {
    return { error: "Too many wrong tries. Please wait 10 minutes, or ask your office for a new password." };
  }

  const user = await accountByEmail(email);
  const valid = await bcrypt.compare(password, user?.password ?? NOBODY);
  if (!user || user.status !== "ACTIVE" || !valid) {
    rateLimit(here, 10, 600_000);
    rateLimit(anywhere, 100, 600_000);
    return { error: "Invalid email or password." };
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
