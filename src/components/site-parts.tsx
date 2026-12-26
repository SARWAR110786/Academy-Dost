import Link from "next/link";
import type { Site } from "@/lib/brand";

export type SiteCourse = { id: string; title: string; description: string | null; durationMonths: number; startDate: Date | null };
export const months = (n: number) => `${n} month${n === 1 ? "" : "s"}`;
export const starts = (d: Date | null) => (d && d > new Date() ? `Starts on ${d.toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "Asia/Karachi" })}` : "");

export function CourseList({ courses, base, short }: { courses: SiteCourse[]; base: string; short?: boolean }) {
  if (!courses.length) return <p className="text-xl">New courses will be shown here soon. <Link href={`${base}/contact`} className="font-semibold underline underline-offset-4">Ask us</Link></p>;
  return (
    <ul className="divide-y divide-slate-300 border-y border-slate-300">
      {courses.map((c) => (
        <li key={c.id} className="grid gap-x-10 gap-y-2 py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_auto] md:items-start">
          <div><h3 className="text-[26px] leading-tight text-slate-900">{c.title}</h3><p className="mt-1 text-slate-600">{[months(c.durationMonths), starts(c.startDate)].filter(Boolean).join(", ")}</p></div>
          <p className={`max-w-[60ch] ${short ? "line-clamp-3" : "whitespace-pre-line"}`}>{c.description}</p>
          <Link href={`${base}/admissions`} aria-label={`Admission for ${c.title}`} className="inline-flex min-h-11 items-center font-semibold text-brand-600 underline decoration-2 underline-offset-4 hover:text-brand-700">Admission</Link>
        </li>
      ))}
    </ul>
  );
}

export function ContactList({ site }: { site: Site }) {
  const link = "font-semibold text-slate-900 underline decoration-2 underline-offset-4 hover:text-brand-600";
  const rows = [
    site.phone && ["Phone", <a key="p" href={`tel:${site.phone.replace(/[^\d+]/g, "")}`} className={link}>{site.phone}</a>],
    site.whatsapp && ["WhatsApp", <a key="w" href={site.whatsapp} target="_blank" rel="noopener noreferrer" className={link}>Write to us</a>],
    site.email && ["Email", <a key="e" href={`mailto:${site.email}`} className={`${link} break-all`}>{site.email}</a>],
    site.address && ["Address", <a key="a" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${site.name}, ${site.address}`)}`} target="_blank" rel="noopener noreferrer" className={link}>{site.address}</a>],
  ].filter(Boolean) as [string, React.ReactNode][];
  return (
    <dl className="divide-y divide-slate-300 border-y border-slate-300 text-xl">
      {rows.map(([label, value]) => <div key={label} className="grid grid-cols-[7rem_minmax(0,1fr)] gap-4 py-4"><dt className="text-slate-600">{label}</dt><dd>{value}</dd></div>)}
    </dl>
  );
}
