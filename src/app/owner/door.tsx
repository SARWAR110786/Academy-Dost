import { Logo } from "@/components/logo";

/** The small page in front of the owner's portal: sign in, or start. */
export function Door({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <main className="portal on-dark flex min-h-dvh flex-col items-center justify-center bg-brand-700 px-4 py-8">
      <Logo onDark className="h-14 w-auto" />
      <div className="mt-6 w-full max-w-md rounded-xl bg-white p-6 text-slate-700 sm:p-8">
        <h1 className="text-[28px] font-semibold leading-tight text-slate-900">{title}</h1>
        <p className="mb-5 mt-1 text-slate-600">{text}</p>
        {children}
      </div>
    </main>
  );
}
