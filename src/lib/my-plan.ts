import { db } from "@/lib/db";
import { subscription, type PaymentRow, type PlanRow, type SubscriptionInput } from "@/lib/subscription";

type Row = Omit<SubscriptionInput, "payments" | "plans" | "students"> & { students: number };
const kept = new Map<string, { until: number; value: Promise<ReturnType<typeof subscription>> }>();

async function read(id: string) {
  const [, rows, payments, plans] = await db.$transaction([
    db.$queryRaw`select set_config('app.institute_id', ${id}, true)`,
    db.$queryRaw<Row[]>`select status::text as status, "trialEndsAt", "planId", "studentLimit", "limitPassedAt", "cancelledAt", "endsAt",
      (select count(*)::int from "Student" where status = 'ACTIVE') as students from "Institute" where id = ${id}`,
    db.$queryRaw<PaymentRow[]>`select amount, "periodStart", "periodEnd", "planId" from "InstitutePayment"`,
    db.$queryRaw<PlanRow[]>`select id, name, "maxStudents", "monthlyPrice", position from "Plan"`,
  ]);
  return { ...subscription({ ...rows[0], payments, plans }), students: rows[0].students, cancelled: Boolean(rows[0].cancelledAt) };
}

/** The plan of one institute. Kept for 20 seconds, because every saved change asks for it. */
export function planOf(id: string, fresh = false) {
  const old = kept.get(id);
  if (!fresh && old && old.until > Date.now()) return old.value as ReturnType<typeof read>;
  const value = read(id);
  kept.set(id, { until: Date.now() + 20_000, value });
  value.catch(() => kept.delete(id));
  return value;
}
export const forgetPlan = (id: string) => kept.delete(id);

/** After the plan has ended, an institute can view and download, but not add or change. */
export class PlanEnded extends Error {
  code = "PLAN_ENDED";
}
export async function mustBeOpen(id: string) {
  if ((await planOf(id)).phase === "closed") throw new PlanEnded("The plan of this institute has ended");
}
