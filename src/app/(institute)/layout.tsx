import Link from "next/link";
import { Logo } from "@/components/logo";

/** Admission form and student check. Each institute will get its own copy of these pages. */
export default function InstituteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="site flex min-h-screen flex-col bg-white text-slate-800">
      <header className="mx-auto flex h-20 w-full max-w-[1280px] items-center px-5 sm:px-8"><Link href="/" aria-label="Academy Dost home"><Logo className="h-14 w-auto" /></Link></header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
