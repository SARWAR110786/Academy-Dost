import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { SocialIcons } from "@/components/social-links";
import { instituteBySlug } from "@/lib/account";
import { INSTITUTE } from "@/lib/institute";
import { FitScreen } from "./FitScreen";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Sign in | Academy Dost" };

// "web-only" things are not shown in the installed app: there people see the login and nothing else.
const link = "font-semibold underline decoration-2 underline-offset-4";

/** On an institute's own login link, its name is shown. */
async function InstituteName({ searchParams }: { searchParams: Promise<{ i?: string | string[] }> }) {
  const { i } = await searchParams;
  const institute = typeof i === "string" && i.length <= 80 ? await instituteBySlug(i) : null;
  return institute && <p className="mb-3 text-center text-2xl font-semibold leading-tight text-balance">{institute.name}</p>;
}

export default function LoginPage({ searchParams }: { searchParams: Promise<{ i?: string | string[] }> }) {
  return (
    <main className="site bg-brand-700 on-dark relative h-dvh [@media(max-height:480px)]:h-auto overflow-clip text-lg text-white">
      <div className="relative mx-auto flex h-dvh [@media(max-height:480px)]:h-auto max-w-[1500px] flex-col px-4 sm:px-8 lg:px-12">
        <header className="flex shrink-0 items-center justify-between gap-4 py-2.5 lg:py-3.5">
          <Link href="/" aria-label={`${INSTITUTE.name} home`} className="app-still flex items-center gap-3 py-2"><Logo onDark className="h-13 w-auto lg:h-15" /></Link>
          <div className="web-only flex items-center gap-4 lg:gap-6"><SocialIcons /><Link href="/" className={`${link} whitespace-nowrap max-sm:hidden`}>Back to the website</Link></div>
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
              <Suspense fallback={null}><InstituteName searchParams={searchParams} /></Suspense>
              <div id="login-form" className="text-slate-900"><Suspense fallback={null}><LoginForm /></Suspense></div>
              <p className="web-only relative z-20 mt-4 text-center">New institute? <Link href="/#demo" className={link}>Get a free demo</Link></p>
              <p className="web-only relative z-20 mt-1 text-center">Forgot your password? <a href={INSTITUTE.whatsapp} className={link}>Ask the office</a></p>
              </FitScreen>
            </div>
        </div>
      </div>
    </main>
  );
}
