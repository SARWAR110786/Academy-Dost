import { notFound } from "next/navigation";
import { instituteBySlug } from "@/lib/account";

export const instant = false;

/** The public pages of one institute: its admission form and its student check. */
export default async function InstituteLayout({ children, params }: { children: React.ReactNode; params: Promise<{ institute: string }> }) {
  const institute = await instituteBySlug((await params).institute);
  if (!institute) notFound();
  return (
    <div className="site flex min-h-screen flex-col bg-white text-slate-800">
      <header className="mx-auto flex min-h-20 w-full max-w-[1280px] items-center px-5 py-4 sm:px-8"><p className="font-display text-2xl font-bold leading-tight tracking-[-0.02em] text-slate-900 sm:text-3xl">{institute.name}</p></header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
