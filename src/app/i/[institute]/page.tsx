import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactList, CourseList, months } from "@/components/site-parts";
import { siteBySlug } from "@/lib/brand";
import { asInstitute, prisma } from "@/lib/prisma";

export const instant = false;

export default async function SiteHome({ params }: { params: Promise<{ institute: string }> }) {
  const site = await siteBySlug((await params).institute);
  if (!site) notFound();
  if (!site.open) return null;
  const base = (await headers()).get("x-site") === site.slug ? "" : `/i/${site.slug}`;
  const [courses, stories] = await asInstitute(site.id, () => Promise.all([
    prisma.course.findMany({ where: { active: true }, orderBy: [{ startDate: "desc" }, { title: "asc" }], select: { id: true, title: true, description: true, durationMonths: true, startDate: true } }),
    prisma.testimonial.findMany({ where: { published: true, quote: { not: null } }, orderBy: [{ featured: "desc" }, { createdAt: "desc" }], take: 3 }),
  ]));
  const wrap = "mx-auto max-w-[1240px] px-5 sm:px-8";
  const h2 = "text-[clamp(32px,4vw,52px)] leading-[1.05] text-slate-900";

  return (
    <>
      <section className="on-dark bg-brand-600 text-white">
        <div className={`${wrap} grid items-center gap-12 py-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16 lg:py-24`}>
          <div>
            <h1 className="text-[clamp(42px,6vw,82px)] leading-[1] text-balance">{site.tagline || `Learn at ${site.name}`}</h1>
            {site.address && <p className="mt-5 text-xl">{site.name}, {site.address}</p>}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={`${base}/admissions`} className="inline-flex min-h-13 items-center rounded-xl bg-white px-7 text-xl font-semibold text-slate-900 transition-colors hover:bg-slate-100">Fill in the admission form</Link>
              {site.whatsapp && <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-13 items-center rounded-xl border-2 border-white px-7 text-xl font-semibold transition-colors hover:bg-white hover:text-slate-900">Ask on WhatsApp</a>}
            </div>
          </div>
          {courses.length > 0 && (
            <div className="rounded-2xl bg-white p-6 text-slate-800 sm:p-8">
              <h2 className="text-2xl text-slate-900">Open for admission</h2>
              <ul className="mt-3 divide-y divide-slate-200">
                {courses.slice(0, 5).map((c) => <li key={c.id} className="flex items-baseline justify-between gap-6 py-3.5"><span className="text-xl font-semibold text-slate-900">{c.title}</span><span className="shrink-0 text-slate-600">{months(c.durationMonths)}</span></li>)}
              </ul>
              {courses.length > 5 && <p className="mt-2"><Link href={`${base}/courses`} className="font-semibold text-brand-600 underline decoration-2 underline-offset-4">See all {courses.length} courses</Link></p>}
            </div>
          )}
        </div>
      </section>

      {site.about && <section className={`${wrap} grid gap-6 pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16 lg:pt-28`}><h2 className={h2}>About us</h2><p className="max-w-[62ch] whitespace-pre-line text-[22px] leading-relaxed">{site.about}</p></section>}

      <section className={`${wrap} py-16 lg:py-28`}><h2 className={`${h2} mb-8`}>Our courses</h2><CourseList courses={courses.slice(0, 6)} base={base} short />{courses.length > 0 && <p className="mt-6"><Link href={`${base}/courses`} className="font-semibold text-brand-600 underline decoration-2 underline-offset-4">Read more about the courses</Link></p>}</section>

      {stories.length > 0 && (
        <section className="bg-slate-100">
          <div className={`${wrap} py-16 lg:py-28`}>
            <h2 className={`${h2} mb-10`}>What our students say</h2>
            <ul className="grid gap-10 md:grid-cols-3 md:gap-12">
              {stories.map((s) => (
                <li key={s.id}><p className="text-[21px] leading-relaxed text-slate-900">{s.quote}</p><p className="mt-4 font-semibold text-slate-900">{s.name}</p>{s.role && <p className="text-slate-600">{s.role}</p>}
                  {s.youtubeId && <p className="mt-2"><a href={`https://www.youtube.com/watch?v=${encodeURIComponent(s.youtubeId)}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-600 underline decoration-2 underline-offset-4">Watch the video</a></p>}</li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className={`${wrap} grid gap-8 py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16 lg:py-28`}><h2 className={h2}>Visit or call us</h2><ContactList site={site} /></section>
    </>
  );
}
