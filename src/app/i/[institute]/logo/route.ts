import { instituteBySlug } from "@/lib/account";
import { asInstitute, prisma } from "@/lib/prisma";

export async function GET(_req: Request, { params }: { params: Promise<{ institute: string }> }) {
  const institute = await instituteBySlug((await params).institute);
  const logo = institute && (await asInstitute(institute.id, () => prisma.logo.findFirst({ select: { data: true } })));
  if (!logo) return new Response("Not found", { status: 404 });
  return new Response(Buffer.from(logo.data), { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=31536000, immutable", "Content-Security-Policy": "default-src 'none'" } });
}
