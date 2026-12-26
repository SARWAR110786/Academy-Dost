import type { Metadata } from "next";
import { Logo } from "@/components/logo";
import { INSTITUTE } from "@/lib/institute";
import "../(site)/site.css";

export const metadata: Metadata = {
  title: "Privacy | Academy Dost",
  description: "What information Academy Dost keeps for an institute, who can see it, where it is stored and what happens when an institute leaves.",
  alternates: { canonical: "/privacy" },
};

/** Every line here must stay true for the portal. When the portal stores something new, change this page too. */
const TEXT: [string, string[]][] = [
  ["Who owns the records", ["Each institute owns its own records. We store them so the institute can use the portal."]],
  ["What we keep", [
    "Names, phone numbers, emails, CNIC numbers, dates of birth, addresses, guardian details, courses, attendance, marks, homework files, quizzes, fees, salaries, letters to employees and notices. We also keep a list of who added, changed or deleted something. Passwords are stored scrambled, so nobody can read them.",
    "If you ask for a demo, we receive the details you send us on WhatsApp.",
  ]],
  ["Why we keep it", ["To run the portal, give support and manage the institute's plan. We do not sell this information."]],
  ["Who can see it", ["The institute's admin sees its records. Teachers and students see only what their login allows, and parents can look through their child's login. Other institutes cannot see it. SkillTek staff open an institute's records only to give support or fix a problem."]],
  ["Children's information", ["Institutes add student records and should have permission from parents or guardians. Parents can ask the institute to correct or remove their child's details."]],
  ["Where it is stored", ["Records are stored in a cloud database of Supabase in Mumbai, India. The website and the backups are on servers of Hostinger. A backup is made every night. When something breaks, a short technical report without names or records goes to Sentry in the European Union."]],
  ["WhatsApp", ["When an institute sends a reminder, the message goes through WhatsApp, which has its own privacy policy."]],
  ["Website visits", ["We do not use tracking or advertising cookies. After you sign in, one cookie keeps you signed in."]],
  ["If an institute leaves", ["It can cancel at any time. We hand over its data and delete our copy within 30 days. Old backups are removed within about 3 months."]],
];

export default function Page() {
  return (
    <div className="ad">
      <header className="bar"><div className="wrap"><a href="/" className="brand" aria-label="Academy Dost, first page"><Logo /></a><a href="/login">Login</a></div></header>
      <main className="legal">
        <div className="wrap">
          <h1>Privacy at Academy Dost</h1>
          <p>Academy Dost is made and managed by SkillTek, Thatta, Sindh. This page explains what information we keep and why.</p>
          {TEXT.map(([title, lines]) => <section key={title} style={{ padding: 0 }}><h2>{title}</h2>{lines.map((l) => <p key={l}>{l}</p>)}</section>)}
          <h2>Contact us</h2>
          <p><a href={INSTITUTE.whatsapp}>WhatsApp {INSTITUTE.phone}</a> or <a href="mailto:theskilltek@gmail.com">theskilltek@gmail.com</a>. Last updated: 26 December 2026.</p>
        </div>
      </main>
    </div>
  );
}
