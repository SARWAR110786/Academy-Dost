import { NextResponse, type NextRequest } from "next/server";
import { verifySession, SESSION_COOKIE, type Role } from "@/lib/session";
import { isBlockedAgent } from "@/lib/blocked-bots";
import { siteOfHost } from "@/lib/site-address";

const ROUTE_ROLES: { prefix: string; role: Role }[] = [
  { prefix: "/admin", role: "ADMIN" },
  { prefix: "/teacher", role: "TEACHER" },
  { prefix: "/student", role: "STUDENT" },
];

/** The pages of an institute's own website, on its own address: / shows /i/easytech, and so on. */
const SITE_PAGES = new Set(["/", "/courses", "/contact", "/admissions", "/verify"]);

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // AI crawlers and scraping tools may not copy the site. robots.txt stays
  // readable so well-behaved bots can see they are not allowed.
  if (pathname !== "/robots.txt" && isBlockedAgent(req.headers.get("user-agent"))) {
    return new NextResponse("Automated access to this website is not permitted.", {
      status: 403,
      headers: { "content-type": "text/plain; charset=utf-8", "x-robots-tag": "noai, noimageai" },
    });
  }

  const site = siteOfHost(req.headers.get("x-forwarded-host") ?? req.headers.get("host"));
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySession(token) : null;
  // A login made on one address never works on another one.
  const user = session && (session.site ?? "") === site ? session : null;

  // Only this file says which address was opened; what a visitor sends in this header is thrown away.
  const headers = new Headers(req.headers);
  headers.delete("x-site");
  if (site) headers.set("x-site", site);
  if (token && !user) {
    const rest = req.cookies.getAll().filter((c) => c.name !== SESSION_COOKIE).map((c) => `${c.name}=${c.value}`).join("; ");
    if (rest) headers.set("cookie", rest);
    else headers.delete("cookie");
  }
  const request = { headers };

  const matched = ROUTE_ROLES.find((r) => pathname.startsWith(r.prefix));

  if (matched) {
    if (!user) {
      const url = req.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    if (user.role !== matched.role) {
      const url = req.nextUrl.clone();
      url.pathname = "/login";
      return NextResponse.redirect(url);
    }
    return NextResponse.next({ request });
  }

  if (site) {
    if (SITE_PAGES.has(pathname)) {
      const url = req.nextUrl.clone();
      url.pathname = `/i/${site}${pathname === "/" ? "" : pathname}`;
      return NextResponse.rewrite(url, { request });
    }
    // The pages of other institutes are not shown here.
    if (pathname.startsWith("/i/") && pathname.split("/")[2] !== site) {
      const url = req.nextUrl.clone();
      url.pathname = "/";
      url.search = "";
      return NextResponse.redirect(url);
    }
  }

  // The login form is always shown so a password is required even when a
  // session cookie is still present.
  return NextResponse.next({ request });
}

export const config = {
  // Every page and API route, except Next.js build assets and the icons.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icons/).*)"],
};
