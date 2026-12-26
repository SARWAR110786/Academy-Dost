import type { PDFDocument, PDFImage, PDFPage } from "pdf-lib";
import { instituteBySlug } from "@/lib/account";
import { planOf } from "@/lib/my-plan";
import { asInstitute, prisma } from "@/lib/prisma";

export type Brand = { name: string; logo: string | null };
export const logoUrl = (slug: string, version: string | null | undefined) => (version ? `/i/${slug}/logo?v=${version}` : null);

/** Name and logo of the institute that is signed in. */
export async function myBrand(): Promise<Brand> {
  const [setting, institute] = await Promise.all([prisma.setting.findFirst({ select: { instituteName: true, logoUrl: true } }), prisma.institute.findFirst({ select: { slug: true, name: true } })]);
  return { name: setting?.instituteName || institute?.name || "Academy Dost", logo: institute ? logoUrl(institute.slug, setting?.logoUrl) : null };
}

/** The public face of an institute, found by its address. Null when there is no such institute or it is paused. */
export async function siteBySlug(slug: string) {
  const institute = await instituteBySlug(slug.toLowerCase());
  if (!institute) return null;
  const [s, plan] = await Promise.all([asInstitute(institute.id, () => prisma.setting.findFirst()), planOf(institute.id)]);
  const digits = (s?.phone ?? "").replace(/\D/g, "").replace(/^(0092|92|0)/, "");
  return {
    id: institute.id, slug: slug.toLowerCase(), name: s?.instituteName || institute.name, tagline: s?.tagline ?? "", about: s?.siteAbout ?? "", address: s?.address ?? "", email: s?.email ?? "",
    phone: s?.phone ?? "", whatsapp: /^3\d{9}$/.test(digits) ? `https://wa.me/92${digits}` : "", logo: logoUrl(slug.toLowerCase(), s?.logoUrl), color: s?.siteColor ?? null,
    /** The website is online while the institute has a plan. */
    open: plan.phase !== "closed",
  };
}
export type Site = NonNullable<Awaited<ReturnType<typeof siteBySlug>>>;

const channel = (v: number) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const light = ([r, g, b]: number[]) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
/** The chosen colour, made darker until white words on it are easy to read, and an even darker one for large areas. */
export function shades(hex: string | null): { main: string; deep: string } | null {
  if (!hex || !/^#[0-9a-f]{6}$/.test(hex)) return null;
  let rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  while (1.05 / (light(rgb) + 0.05) < 5) rgb = rgb.map((v) => Math.floor(v * 0.93));
  const text = (c: number[]) => `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  return { main: text(rgb), deep: text(rgb.map((v) => Math.floor(v * 0.8))) };
}

/** The logo for a PDF, or nothing. A picture that cannot be read never stops the document. */
export async function pdfLogo(doc: PDFDocument): Promise<PDFImage | null> {
  try {
    const logo = await prisma.logo.findFirst({ select: { data: true } });
    return logo && (await doc.embedPng(logo.data));
  } catch (error) {
    console.error("[logo] not shown in the PDF:", error);
    return null;
  }
}
/** Draws it inside a box, its left top corner at x, y. Gives back the width it used. */
export function drawLogo(page: PDFPage, image: PDFImage, x: number, y: number, maxWidth: number, maxHeight: number): number {
  const k = Math.min(maxWidth / image.width, maxHeight / image.height);
  page.drawImage(image, { x, y: y - image.height * k, width: image.width * k, height: image.height * k });
  return image.width * k;
}
