import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { CourseList } from "@/components/site-parts";
import { siteBySlug } from "@/lib/brand";
import { asInstitute, prisma } from "@/lib/prisma";

export const instant = false;
export const metadata: Metadata = { title: "Courses" };

export default async function SiteCourses({ params }: { params: Promise<{ institute: string }> }) {
  const site = await siteBySlug((await params).institute);
  if (!site) notFound();
  if (!site.open) return null;
  const base = (await headers()).get("x-site") === site.slug ? "" : `/i/${site.slug}`;
  const courses = await asInstitute(site.id, () => prisma.course.findMany({ where: { active: true }, orderBy: { title: "asc" }, select: { id: true, title: true, description: true, durationMonths: true, startDate: true } }));
  return <section className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8 lg:py-24"><h1 className="mb-10 text-[clamp(40px,5.4vw,72px)] leading-[1.02] text-slate-900">Courses</h1><CourseList courses={courses} base={base} /></section>;
}
