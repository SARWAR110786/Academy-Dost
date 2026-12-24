import { SESSION_COOKIE } from "@/lib/auth";

export async function POST() {
  // Signing out from any portal (admin, teacher, student) returns to the
  // login page, on the website and in the installed app. The Location is relative on purpose: behind Hostinger's proxy the
  // request URL is the internal server address, not the public one.
  // 303 makes the browser follow up with a GET.
  const res = new Response(null, { status: 303, headers: { Location: "/login" } });
  res.headers.append(
    "Set-Cookie",
    `${SESSION_COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`,
  );
  return res;
}
