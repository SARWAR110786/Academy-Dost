import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { shades, siteBySlug } from "@/lib/brand";
import { SITE_URL } from "@/lib/institute";
import { PARENT } from "@/lib/site-address";

export const instant = false;

type Props = { params: Promise<{ institute: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const site = await siteBySlug((await params).institute);
  if (!site) return { robots: { index: false } };
  const own = (await headers()).get("x-site") === site.slug;
  const title = { default: site.name, template: `%s | ${site.name}` };
  const description = [site.tagline || `Courses, admission and contact of ${site.name}.`, site.address].filter(Boolean).join(" ");
  const base = own ? `https://${site.slug}.${PARENT}` : SITE_URL;
  // Search engines should know only one address of a website.
  return {
    metadataBase: new URL(base), title, description, applicationName: site.name, manifest: null, appleWebApp: null, robots: own && site.open ? { index: true, follow: true } : { index: false },
    icons: site.logo ? { icon: site.logo, apple: site.logo } : undefined,
    openGraph: { type: "website", siteName: site.name, title: site.name, description, images: site.logo ? [site.logo] : [] }, twitter: { card: "summary", title: site.name, description, images: site.logo ? [site.logo] : [] },
  };
}

/** The website of one institute. Its name, logo, colour, courses and contact come from its own portal. */
export default async function InstituteLayout({ children, params }: Props & { children: React.ReactNode }) {
  const site = await siteBySlug((await params).institute);
  if (!site) notFound();
  const own = (await headers()).get("x-site") === site.slug;
  const base = own ? "" : `/i/${site.slug}`;
  const login = own ? "/login" : `/login?i=${site.slug}`;
  const color = shades(site.color);
  const style = (color ? { "--color-brand-600": color.main, "--color-brand-700": color.deep, "--color-brand-800": color.deep } : {}) as CSSProperties;
  const links = [["Courses", `${base}/courses`], ["Admission", `${base}/admissions`], ["Contact", `${base}/contact`]];
  const line = "font-semibold underline decoration-2 underline-offset-4";

  if (!site.open) {
    return (
      <div className="site grid min-h-screen place-items-center bg-white px-5 text-center text-slate-800" style={style}>
        <div><h1 className="text-[clamp(34px,6vw,60px)] leading-tight text-slate-900">{site.name}</h1><p className="mt-3 text-xl">This website is not online at the moment.</p><p className="mt-6 text-lg"><a href={login} className={line}>Login</a></p></div>
      </div>
    );
  }
  return (
    <div className="site flex min-h-screen flex-col bg-white text-lg text-slate-800" style={style}>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-x-4 gap-y-1 md:gap-x-8 px-5 py-3 sm:px-8">
          <Link href={base || "/"} className="mr-auto flex min-h-14 min-w-0 flex-1 items-center gap-3">
            {site.logo && <img src={site.logo} alt="" className="h-11 w-auto max-w-20 shrink-0 object-contain md:h-14 md:max-w-40" />}
            <span className="font-display text-xl font-bold leading-tight tracking-[-0.02em] text-slate-900 sm:text-2xl">{site.name}</span>
          </Link>
          <nav aria-label="Pages" className="flex flex-wrap items-center gap-x-6 max-md:order-3 max-md:w-full">
            {links.map(([label, href]) => <Link key={href} href={href} className="flex min-h-11 items-center font-semibold text-slate-900 underline-offset-8 hover:text-brand-600 hover:underline">{label}</Link>)}
          </nav>
          <a href={login} className="inline-flex min-h-11 shrink-0 items-center rounded-xl bg-brand-600 px-5 font-semibold text-white transition-colors hover:bg-brand-700">Login</a>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-slate-200">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-x-10 gap-y-2 px-5 py-6 sm:px-8">
          <p className="font-semibold text-slate-900">{site.name}</p>
          <p className="text-base text-slate-600">Website and portal by <a href={SITE_URL} className="underline underline-offset-4">Academy Dost</a></p>
        </div>
      </footer>
    </div>
  );
}
