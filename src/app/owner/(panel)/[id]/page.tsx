import { Trash2 } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AskButton } from "@/components/ask";
import { ConfirmDelete } from "@/components/confirm-delete";
import { Badge, Card, CardHeader, PageHeader, StatCard, Table } from "@/components/ui";
import { readInstitute, stateOf } from "@/lib/owner";
import { rollYear } from "@/lib/roll-number";
import { formatCurrency, formatDate } from "@/lib/utils";
import { deletePayment, setInstituteStatus } from "../../actions";
import { EditInstituteForm, PaymentForm, ResetPassword } from "../../forms";

export const instant = false;

const day = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi" }).format(d);

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const i = await readInstitute((await params).id);
  if (!i) notFound();
  const paidUntil = i.payments[0]?.periodEnd ?? null;
  const state = stateOf({ ...i, paidUntil });
  const paused = i.status === "SUSPENDED";
  // The next payment starts the day after the last one ended, for one month.
  const from = paidUntil ? new Date(paidUntil.getTime() + 1000) : new Date();
  const to = new Date(from);
  to.setMonth(to.getMonth() + 1);
  to.setDate(to.getDate() - 1);

  return (
    <div>
      <p className="mb-2"><Link href="/owner" className="font-semibold text-brand-700 underline underline-offset-4">All institutes</Link></p>
      <PageHeader
        title={i.name}
        subtitle={[i.city, i.phone, `since ${formatDate(i.createdAt)}`].filter(Boolean).join(", ")}
        action={
          <form action={setInstituteStatus}>
            <input type="hidden" name="id" value={i.id} />
            <input type="hidden" name="status" value={paused ? "ACTIVE" : "SUSPENDED"} />
            {paused
              ? <AskButton ask={`Start ${i.name} again?`} yes="Yes, start" note="Everyone there can sign in again. All their data is still here.">Start again</AskButton>
              : <AskButton variant="secondary" ask={`Pause ${i.name}?`} yes="Yes, pause" note="Nobody there can sign in until you start it again. No data is deleted.">Pause</AskButton>}
          </form>
        }
      />
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Status" value={<Badge tone={state.tone}>{state.text}</Badge>} />
        <StatCard label="Active students" value={i.studentLimit === null ? i.students : `${i.students} of ${i.studentLimit}`} hint={i.studentLimit !== null && i.students > i.studentLimit ? "More than they pay for" : undefined} />
        <StatCard label="Paid until" value={formatDate(paidUntil)} />
        <StatCard label="Roll numbers" value={`${i.code}-${rollYear()}`} />
      </div>

      <div className="grid gap-5">
        <Card>
          <CardHeader title="Admin login" subtitle="They add their own teachers and students" />
          <ul className="divide-y divide-slate-200 border-t border-slate-200">
            {i.admins.map((a) => (
              <li key={a.id} className="grid gap-3 px-5 py-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:items-center">
                <div className="min-w-0"><p className="font-semibold text-slate-900">{a.name}</p><p className="break-all text-slate-600">{a.email}</p></div>
                <ResetPassword id={a.id} email={a.email} />
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <CardHeader title="Payments" subtitle="What this institute paid to Academy Dost" />
          <PaymentForm id={i.id} from={day(from)} to={day(to)} />
          {i.payments.length > 0 && (
            <Table head={["Paid for", "Amount", "How", "Received", "Actions"]} main={0} side={1}>
              {i.payments.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3">{formatDate(p.periodStart)} to {formatDate(p.periodEnd)}</td>
                  <td className="px-4 py-3 font-semibold tabular-nums">{formatCurrency(p.amount)}</td>
                  <td className="px-4 py-3">{p.method ?? "-"}</td>
                  <td className="px-4 py-3">{formatDate(p.paidAt)}</td>
                  <td className="px-4 py-3"><ConfirmDelete action={deletePayment} message={`Delete this payment of ${formatCurrency(p.amount)}? Use this only for a mistake.`} fields={<input type="hidden" name="id" value={p.id} />}><Trash2 className="h-4 w-4" /></ConfirmDelete></td>
                </tr>
              ))}
            </Table>
          )}
        </Card>

        <Card>
          <CardHeader title="Institute details" />
          <EditInstituteForm year={rollYear()} values={{ id: i.id, name: i.name, code: i.code, city: i.city, phone: i.phone, studentLimit: i.studentLimit, trial: i.trialEndsAt ? day(i.trialEndsAt) : "", codeLocked: i.codeLocked }} />
        </Card>

        <Card>
          <CardHeader title="Their public pages" subtitle="The institute can share these links" />
          <ul className="grid gap-2 px-5 pb-5">
            {[["Admission form", `/i/${i.slug}/admissions`], ["Check a student", `/i/${i.slug}/verify`]].map(([label, href]) => (
              <li key={href}><a href={href} target="_blank" rel="noopener" className="break-all font-semibold text-brand-700 underline underline-offset-4">{label}</a></li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
