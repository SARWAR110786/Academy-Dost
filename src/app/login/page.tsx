import Image from "next/image";
import Link from "next/link";
import { headers } from "next/headers";
import { cache, Suspense } from "react";
import { Logo } from "@/components/logo";
import { SocialIcons } from "@/components/social-links";
import { siteBySlug } from "@/lib/brand";
import { INSTITUTE } from "@/lib/institute";
import { FitScreen } from "./FitScreen";
import { LoginForm } from "./LoginForm";

export async function generateMetadata({ searchParams }: Search) {
  const site = await thisSite((await searchParams).i);
  return site ? { title: `Sign in | ${site.name}`, icons: site.logo ? { icon: site.logo } : undefined } : { title: "Sign in | Academy Dost" };
}

// "web-only" things are not shown in the installed app: there people see the login and nothing else.
const link = "font-semibold underline decoration-2 underline-offset-4";

type Search = { searchParams: Promise<{ i?: string | string[] }> };

/** The institute of this login: from its own address, or from its login link (/login?i=easytech). */
const thisSite = cache(async (i: string | string[] | undefined) => {
  const slug = (await headers()).get("x-site") ?? (typeof i === "string" && i.length <= 80 ? i : "");
  return slug ? siteBySlug(slug) : null;
});

const Product = () => <Link href="/" aria-label={`${INSTITUTE.name} home`} className="app-still flex items-center gap-3 py-2"><Logo onDark className="h-13 w-auto lg:h-15" /></Link>;

async function Mark({ searchParams }: Search) {
  const site = await thisSite((await searchParams).i);
  if (!site) return <Product />;
  return (
    <span className="flex min-h-17 min-w-0 items-center gap-3">
      {site.logo && <img src={site.logo} alt="" className="h-13 w-auto max-w-32 rounded-xl bg-white object-contain p-1" />}
      <span className="font-display text-xl font-bold leading-tight tracking-[-0.02em] sm:text-2xl">{site.name}</span>
    </span>
  );
}

/** These are the pages of Academy Dost, not of an institute. */
async function Social({ searchParams }: Search) {
  return (await thisSite((await searchParams).i)) ? null : <SocialIcons />;
}

async function Form({ searchParams }: Search) {
  const site = await thisSite((await searchParams).i);
  return <LoginForm link={site?.slug ?? ""} />;
}

async function Help({ searchParams }: Search) {
  const site = await thisSite((await searchParams).i);
  if (site) return site.whatsapp ? <p className="web-only relative z-20 mt-4 text-center">Forgot your password? <a href={site.whatsapp} className={link}>Ask the office</a></p> : null;
  return (
    <>
      <p className="web-only relative z-20 mt-4 text-center">New institute? <Link href="/#demo" className={link}>Get a free demo</Link></p>
      <p className="web-only relative z-20 mt-1 text-center">Forgot your password? <a href={INSTITUTE.whatsapp} className={link}>Ask the office</a></p>
    </>
  );
}

export default function LoginPage({ searchParams }: Search) {
  return (
    <main className="site bg-brand-700 on-dark relative h-dvh [@media(max-height:480px)]:h-auto overflow-clip text-lg text-white">
      <div className="relative mx-auto flex h-dvh [@media(max-height:480px)]:h-auto max-w-[1500px] flex-col px-4 sm:px-8 lg:px-12">
        <header className="flex shrink-0 items-center justify-between gap-4 py-2.5 lg:py-3.5">
          <Suspense fallback={<span className="h-17" />}><Mark searchParams={searchParams} /></Suspense>
          <div className="web-only flex items-center gap-4 lg:gap-6"><Suspense fallback={null}><Social searchParams={searchParams} /></Suspense><Link href="/" className={`${link} whitespace-nowrap max-sm:hidden`}>Back to the website</Link></div>
        </header>
        <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] items-center gap-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-16">
            <div className="hidden lg:block">
              <p className="font-display text-[clamp(34px,min(4.4vw,8.4vh),84px)] leading-[1.02] tracking-[-0.03em]">Your institute on one page</p>
              <p className="mt-[1.6vh] text-[clamp(18px,1.5vw,26px)]">Students, fees, attendance, tests and results.</p>
              <div className="mt-[3.4vh] w-[min(100%,calc((100dvh-17.5rem)*1.55))] [perspective:1600px]">
                <div className="origin-left rounded-2xl bg-white p-2"><Image src="/site/admin-home.webp" alt="The first page of the admin portal, with sample data" width={1700} height={1020} priority className="h-auto w-full rounded-lg" /></div>
              </div>
            </div>
            <div className="flex h-full min-h-0 items-center">
              <FitScreen className="login-fit mx-auto w-full max-w-[520px]">
              <div id="login-form" className="text-slate-900"><Suspense fallback={null}><Form searchParams={searchParams} /></Suspense></div>
              <Suspense fallback={null}><Help searchParams={searchParams} /></Suspense>
              </FitScreen>
            </div>
        </div>
      </div>
    </main>
  );
}
