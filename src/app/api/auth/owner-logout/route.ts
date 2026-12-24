import { OWNER_COOKIE } from "@/lib/owner-session";

export async function POST() {
  const res = new Response(null, { status: 303, headers: { Location: "/owner/login" } });
  res.headers.append("Set-Cookie", `${OWNER_COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`);
  return res;
}
