/** The rules of the plans: until when an institute may work, what an upgrade costs, and what comes back when it leaves. */
const DAY = 86_400_000;
const PKT = 5 * 3_600_000;
export const GRACE_DAYS = 5;
export const UPGRADE_DAYS = 7;

export type PlanRow = { id: string; name: string; maxStudents: number | null; monthlyPrice: number | null; position: number };
export type PaymentRow = { amount: number; periodStart: Date; periodEnd: Date; planId: string | null };
export type SubscriptionInput = {
  status: "TRIAL" | "ACTIVE" | "SUSPENDED"; trialEndsAt: Date | null; planId: string | null; studentLimit: number | null;
  limitPassedAt: Date | null; cancelledAt: Date | null; endsAt: Date | null; payments: PaymentRow[]; plans: PlanRow[]; students: number;
};
/** open: all works. soon: ends within 7 days. grace: a paid plan ended, all works a few days more. closed: view and download only.
 *  The free trial is one month in total, so it has no extra days: after it, only a saved payment opens the portal again. */
export type Phase = "open" | "soon" | "grace" | "closed";

/** The same day some months later, in Pakistan time. 31 January and one month is 28 February. */
export function addMonths(d: Date, n: number): Date {
  const p = new Date(d.getTime() + PKT), day = p.getUTCDate();
  p.setUTCDate(1);
  p.setUTCMonth(p.getUTCMonth() + n);
  p.setUTCDate(Math.min(day, new Date(Date.UTC(p.getUTCFullYear(), p.getUTCMonth() + 1, 0)).getUTCDate()));
  return new Date(p.getTime() - PKT);
}

/** The paid time that is running now. A payment for an upgrade ends on the same day as the payment it belongs to. */
function running(payments: PaymentRow[], now: Date) {
  const on = payments.filter((p) => p.periodStart <= now && p.periodEnd >= now).sort((a, b) => +a.periodStart - +b.periodStart);
  if (!on.length) return null;
  const start = on[0].periodStart, end = new Date(Math.max(...on.map((p) => +p.periodEnd)));
  return { on, start, end, yearly: +end - +start > 45 * DAY };
}

export function subscription(i: SubscriptionInput, now = new Date()) {
  const plan = i.plans.find((p) => p.id === i.planId) ?? null;
  const limit = plan ? plan.maxStudents : i.studentLimit;
  const run = running(i.payments, now);
  const paidUntil = i.payments.length ? new Date(Math.max(...i.payments.map((p) => +p.periodEnd))) : null;
  const expiresAt = i.cancelledAt ? i.endsAt : paidUntil ?? i.trialEndsAt;
  const left = expiresAt ? Math.ceil((+expiresAt - +now) / DAY) : null;
  const closesAt = expiresAt && (i.cancelledAt || !paidUntil ? expiresAt : new Date(+expiresAt + GRACE_DAYS * DAY));
  const phase: Phase = !expiresAt || left! > 7 ? "open" : now <= expiresAt ? "soon" : now <= closesAt! ? "grace" : "closed";
  const last = [...i.payments].sort((a, b) => +b.periodEnd - +a.periodEnd || +a.periodStart - +b.periodStart)[0];
  const next = limit === null ? null : i.plans.filter((p) => p.maxStudents === null || p.maxStudents > limit).sort((a, b) => a.position - b.position)[0] ?? null;
  return {
    plan, limit, next, expiresAt, daysLeft: left, closesAt, phase,
    billing: !last ? null : +last.periodEnd - +last.periodStart > 45 * DAY || run?.yearly ? "YEARLY" as const : "MONTHLY" as const,
    limitState: limit === null ? "ok" as const : i.students > limit ? "over" as const : i.students >= limit * 0.9 ? "near" as const : "ok" as const,
    upgradeBy: i.limitPassedAt && new Date(+i.limitPassedAt + UPGRADE_DAYS * DAY),
  };
}

/** What to pay for a bigger plan now: only the difference, only for the days that are left. Null when nothing is paid yet. */
export function upgradePrice(i: SubscriptionInput, to: PlanRow, now = new Date()): number | null {
  const run = running(i.payments, now), from = i.plans.find((p) => p.id === i.planId);
  if (!run || !from?.monthlyPrice || !to.monthlyPrice) return null;
  const difference = (to.monthlyPrice - from.monthlyPrice) * (run.yearly ? 10 : 1);
  return Math.max(0, Math.round((difference * (+run.end - +now)) / (+run.end - +run.start)));
}

/** Leaving now. Monthly: works until the paid month ends. Yearly: works until this month ends, and the rest comes back. */
export function leaving(i: SubscriptionInput, now = new Date()): { endsAt: Date; refund: number; months: number; paid: number } {
  const ahead = i.payments.filter((p) => p.periodStart > now).reduce((n, p) => n + p.amount, 0);
  const run = running(i.payments, now);
  if (!run) return { endsAt: i.trialEndsAt && i.trialEndsAt > now ? i.trialEndsAt : now, refund: ahead, months: 0, paid: 0 };
  if (!run.yearly) return { endsAt: run.end, refund: ahead, months: 1, paid: run.on.reduce((n, p) => n + p.amount, 0) };
  let months = 0, used = 0;
  // A started month counts, at the monthly price of the plan the institute had when that month began.
  while (addMonths(run.start, months) <= now) {
    const begins = addMonths(run.start, months);
    const planId = run.on.filter((p) => p.periodStart <= begins).at(-1)?.planId ?? i.planId;
    used += i.plans.find((p) => p.id === planId)?.monthlyPrice ?? 0;
    months++;
  }
  const paid = run.on.reduce((n, p) => n + p.amount, 0);
  return { endsAt: new Date(Math.min(+addMonths(run.start, months) - 1000, +run.end)), refund: Math.max(0, paid - used) + ahead, months, paid };
}
