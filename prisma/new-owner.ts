// Makes the owner's one-time start link. The owner opens it and chooses the email and password there.
//   SITE_URL="https://..." npm run owner:new
import "dotenv/config";
import { createHash, randomBytes } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const url = (process.env.DIRECT_URL ?? "").trim();
if (!url) { console.error("DIRECT_URL is not set."); process.exit(1); }
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });

async function main() {
  const key = randomBytes(24).toString("base64url");
  await db.owner.create({ data: { name: "Owner", setupHash: createHash("sha256").update(key).digest("hex"), setupUntil: new Date(Date.now() + 7 * 86_400_000) } });
  console.log(`Open within 7 days, works once: ${process.env.SITE_URL ?? "http://localhost:3000"}/owner/start#${key}`);
}

main().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => db.$disconnect());
