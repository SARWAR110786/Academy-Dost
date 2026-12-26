import { connection } from "next/server";
import type { ReactNode } from "react";
import { requireUser } from "@/lib/guard";
import { INSTITUTE } from "@/lib/institute";
import { planOf } from "@/lib/my-plan";
import { formatCurrency, formatDate } from "@/lib/utils";

/** Tells the office in time about the end of the plan and about its student limit. */
export async function PlanNotice() {
  await connection();
  const user = await requireUser("ADMIN");
  const p = await planOf(user.instituteId, true);
  const rows: { urgent: boolean; text: ReactNode; ask: string }[] = [];
  const renew = "I want to renew the Academy Dost plan of my institute.";

  if (p.phase === "closed" && !p.billing && !p.cancelled) rows.push({ urgent: true, ask: "I want to choose a plan of Academy Dost for my institute.", text: <><b>Your free month ended on {formatDate(p.expiresAt!)}.</b> Your data is safe, and you can view and download everything. Choose a plan and pay to add and change again.</> });
  else if (p.phase === "closed") rows.push({ urgent: true, ask: renew, text: <><b>Your plan ended on {formatDate(p.expiresAt!)}.</b> You can still view and download everything. Renew to add and change again.</> });
  else if (p.cancelled && p.expiresAt) rows.push({ urgent: false, ask: "I want to keep using Academy Dost.", text: <><b>Your plan is cancelled.</b> Everything works until {formatDate(p.expiresAt)}. Then you can view and download only.</> });
  else if (p.phase === "grace") rows.push({ urgent: true, ask: renew, text: <><b>Your plan ended on {formatDate(p.expiresAt!)}.</b> Everything works until {formatDate(p.closesAt!)}. After that you can view and download only.</> });
  else if (p.phase === "soon") rows.push({ urgent: false, ask: renew, text: <><b>{p.billing ? "Your plan" : "Your free trial"} ends {p.daysLeft! <= 1 ? "within one day" : `in ${p.daysLeft} days`}, on {formatDate(p.expiresAt!)}.</b> {p.billing ? "Please renew in time." : "Choose a plan to keep working."}</> });

  if (p.limitState !== "ok" && p.phase !== "closed") {
    const next = p.next && <> The next plan is {p.next.name}: {p.next.maxStudents ? `up to ${p.next.maxStudents} students` : "no student limit"}{p.next.monthlyPrice && <>, {formatCurrency(p.next.monthlyPrice)} a month</>}.</>;
    const ask = `I want to move my institute to the ${p.next?.name ?? "next"} plan of Academy Dost.`;
    if (p.limitState === "near") rows.push({ urgent: false, ask, text: <><b>You have {p.students} of {p.limit} students.</b>{next}</> });
    else rows.push({ urgent: true, ask, text: p.upgradeBy && p.upgradeBy < new Date()
      ? <><b>You have {p.students} students, and your plan is for {p.limit}.</b> You cannot add new students until you upgrade. Everything else works.{next}</>
      : <><b>You have {p.students} students, and your plan is for {p.limit}.</b> Please upgrade{p.upgradeBy && <> by {formatDate(p.upgradeBy)}</>}. After that you cannot add new students.{next}</> });
  }

  return rows.map((r, n) => (
    <div key={n} role="status" className={`mb-4 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-xl border px-5 py-4 text-lg ${r.urgent ? "border-rose-300 bg-rose-50 text-rose-900" : "border-brand-300 bg-brand-50 text-slate-900"}`}>
      <p className="min-w-0 flex-1 basis-72">{r.text}</p>
      <a href={`${INSTITUTE.whatsapp}?text=${encodeURIComponent(`Assalam o alaikum. ${r.ask}`)}`} target="_blank" rel="noopener noreferrer" className="btn-row min-h-11 bg-white px-4">Write to us on WhatsApp</a>
    </div>
  ));
}
