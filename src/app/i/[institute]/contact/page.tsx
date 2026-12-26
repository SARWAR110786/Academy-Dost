import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContactList } from "@/components/site-parts";
import { siteBySlug } from "@/lib/brand";

export const instant = false;
export const metadata: Metadata = { title: "Contact" };

export default async function SiteContact({ params }: { params: Promise<{ institute: string }> }) {
  const site = await siteBySlug((await params).institute);
  if (!site) notFound();
  if (!site.open) return null;
  return <section className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8 lg:py-24"><h1 className="mb-10 text-[clamp(40px,5.4vw,72px)] leading-[1.02] text-slate-900">Contact</h1><div className="max-w-3xl"><ContactList site={site} /></div></section>;
}
