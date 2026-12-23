/**
 * The product's own name and contact details. Each institute's name, bank account and roll number
 * settings are in the database (Setting), not here.
 */
export const INSTITUTE = {
  name: "Academy Dost",
  short: "Academy Dost",
  about: "One portal for the whole institute: students, fees, attendance, tests and results.",
  // Temporary: the SkillTek office number, until Academy Dost has its own.
  phone: "0312 2098894",
  whatsapp: "https://wa.me/923122098894",
} as const;

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
