// Opens the portal for one new institute: the institute, its settings and its first admin.
//
//   INSTITUTE_NAME="City Academy" INSTITUTE_SLUG="city-academy" \
//   ADMIN_NAME="..." ADMIN_EMAIL="..." ADMIN_PASSWORD="..." npm run institute:new
//
// It needs the owner's connection (DIRECT_URL), not the app's, because the app cannot create institutes.
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const env = (name: string) => (process.env[name] ?? "").trim();
const stop = (why: string): never => { console.error(why); process.exit(1); };

const url = env("DIRECT_URL") || stop("DIRECT_URL is not set.");
const name = env("INSTITUTE_NAME") || stop("Set INSTITUTE_NAME.");
const slug = env("INSTITUTE_SLUG") || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const email = env("ADMIN_EMAIL").toLowerCase();
const password = process.env.ADMIN_PASSWORD ?? "";

if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) stop("INSTITUTE_SLUG: use small letters, numbers and dashes.");
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) stop("Set ADMIN_EMAIL to a valid email address.");
if (password.length < 8 || password.length > 72) stop("Set ADMIN_PASSWORD, 8 to 72 characters.");

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });

async function main() {
  const hash = await bcrypt.hash(password, 10);
  const id = await db.$transaction(async (tx) => {
    if (await tx.institute.findUnique({ where: { slug } })) stop(`"${slug}" is taken. Choose another INSTITUTE_SLUG.`);
    if (await tx.user.findUnique({ where: { email } })) stop("This email already has a login.");
    const institute = await tx.institute.create({ data: { name, slug, trialEndsAt: new Date(Date.now() + 14 * 86_400_000) } });
    await tx.$queryRaw`select set_config('app.institute_id', ${institute.id}, true)`;
    await tx.setting.create({ data: { instituteId: institute.id, instituteName: name, tagline: "", phone: "", address: "", paymentInstructions: "Pay online or at any branch, then submit a copy of this challan to the accounts office." } });
    await tx.user.create({ data: { instituteId: institute.id, name: env("ADMIN_NAME") || "Administrator", email, password: hash, role: "ADMIN" } });
    return institute.id;
  });
  console.log(`Ready: ${name} (${id}). Public pages: /i/${slug}/admissions and /i/${slug}/verify. Admin login: ${email}`);
}

main().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => db.$disconnect());
