import { requireUser } from "@/lib/guard";
import { AskButton } from "@/components/ask";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { loginUrl, siteUrl } from "@/lib/site-address";
import { logoUrl } from "@/lib/brand";
import { LogoField } from "./LogoField";
import {
  Alert,
  Button,
  Card,
  CardHeader,
  Field,
  Input,
  PageHeader,
  Textarea,
} from "@/components/ui";
import { saveLook, updateSettings } from "./actions";
import { ChangePasswordForm } from "./ChangePasswordForm";

async function getSettings() {
  await connection();
  return Promise.all([prisma.setting.findFirst(), prisma.institute.findFirst({ select: { slug: true, code: true, addressLive: true } })]);
}

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string }> }) {
  await requireUser("ADMIN");
  const sp = await searchParams;
  const [s, institute] = await getSettings();

  return (
    <div>
      <PageHeader title="Settings" subtitle="Institute information used across the site" />

      {institute && (
        <Card className="mb-6">
          <CardHeader title="Your login link" subtitle="Give this link to your students and teachers. They sign in with their email, phone or roll number." />
          <dl className="grid gap-4 p-5 text-lg md:grid-cols-2">
            <div><dt className="text-base text-slate-500">Link</dt><dd className="break-all font-semibold text-slate-900">{loginUrl(institute)}</dd></div>
            <div><dt className="text-base text-slate-500">Institute code, for the normal login page</dt><dd className="font-semibold text-slate-900">{institute.code}</dd></div>
          </dl>
        </Card>
      )}

      {institute && (
        <Card id="look" className="mb-6">
          <CardHeader title="Logo and website" subtitle="Your logo is shown on the login, in the portal, on fee slips, salary slips and reports" action={<a href={siteUrl(institute)} target="_blank" rel="noopener" className="btn-row">Open your website</a>} />
          <form action={saveLook} className="grid gap-5 p-5 md:grid-cols-2">
            {sp.error === "logo" && <div className="md:col-span-2"><Alert tone="error">This picture could not be used. Please choose a PNG or JPG file.</Alert></div>}
            {sp.saved === "look" && <div className="md:col-span-2"><Alert tone="success">Saved.</Alert></div>}
            <LogoField key={s?.logoUrl ?? "none"} current={logoUrl(institute.slug, s?.logoUrl)} />
            <Field label="Website colour" hint="Very light colours are made darker, so the words stay easy to read"><Input name="siteColor" type="color" defaultValue={s?.siteColor ?? "#0a5fe0"} className="!h-12 !w-24 cursor-pointer !p-1" /></Field>
            <div className="md:col-span-2"><Field label="About your institute" hint="A few sentences for the website: when it started, what you teach, who teaches"><Textarea name="siteAbout" rows={4} maxLength={1200} defaultValue={s?.siteAbout ?? ""} /></Field></div>
            <p className="text-base text-slate-600 md:col-span-2">Your website: <b className="break-all font-semibold text-slate-900">{siteUrl(institute)}</b>. It takes the name, courses, student stories and contact from this portal.</p>
            <div className="md:col-span-2"><AskButton ask="Save the logo and the website?" yes="Yes, save">Save</AskButton></div>
          </form>
        </Card>
      )}

      <Card>
        <CardHeader title="Institute profile" />
        <form action={updateSettings} className="grid gap-4 p-5 md:grid-cols-2">
          <Field label="Institute name"><Input name="instituteName" defaultValue={s?.instituteName ?? "Academy Dost"} /></Field>
          <Field label="Tagline"><Input name="tagline" defaultValue={s?.tagline ?? ""} /></Field>
          <Field label="Email"><Input name="email" type="email" defaultValue={s?.email ?? ""} /></Field>
          <Field label="Phone"><Input name="phone" defaultValue={s?.phone ?? ""} /></Field>
          <div className="md:col-span-2">
            <Field label="Address"><Input name="address" defaultValue={s?.address ?? ""} /></Field>
          </div>
          <Field label="Currency" hint="e.g. PKR, USD, INR"><Input name="currency" defaultValue={s?.currency ?? "PKR"} /></Field>

          <div className="md:col-span-2 mt-2 border-t border-slate-100 pt-4">
            <h3 className="font-semibold text-slate-800">Banking / payment details</h3>
            <p className="text-base text-slate-500">
              These appear automatically on every fee challan so students know where to pay.
            </p>
          </div>
          <Field label="Bank name"><Input name="bankName" defaultValue={s?.bankName ?? ""} placeholder="e.g. Meezan Bank" /></Field>
          <Field label="Branch"><Input name="bankBranch" defaultValue={s?.bankBranch ?? ""} placeholder="e.g. Gulberg III, Lahore" /></Field>
          <Field label="Account title"><Input name="bankAccountTitle" defaultValue={s?.bankAccountTitle ?? ""} placeholder="e.g. Academy Dost" /></Field>
          <Field label="Account number"><Input name="bankAccountNumber" defaultValue={s?.bankAccountNumber ?? ""} placeholder="e.g. 01234567890123" /></Field>
          <div className="md:col-span-2">
            <Field label="IBAN"><Input name="bankIban" defaultValue={s?.bankIban ?? ""} placeholder="e.g. PK00MEZN0000000123456789" /></Field>
          </div>
          <div className="md:col-span-2">
            <Field label="Payment instructions">
              <Textarea
                name="paymentInstructions"
                rows={2}
                defaultValue={s?.paymentInstructions ?? ""}
                placeholder="e.g. Submit a copy of this challan at any branch or via online transfer."
              />
            </Field>
          </div>

          <div className="md:col-span-2"><AskButton ask="Save the institute settings?" yes="Yes, save" review>Save settings</AskButton></div>
        </form>
      </Card>

      <Card className="mt-6">
        <CardHeader
          title="Account security"
          subtitle="Change the password used to sign in to the admin portal"
        />
        <ChangePasswordForm />
      </Card>
    </div>
  );
}
