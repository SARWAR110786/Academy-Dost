import type { Prisma, Setting } from "@/generated/prisma/client";
import { shades } from "@/lib/brand";
import { challanItems, feePeriodLabel, payableAmount } from "@/lib/challan";
import type { ChallanSlip } from "@/lib/challan-pdf";

export const slipParts = { student: { include: { user: true, course: { select: { title: true } } } } } as const;

/** Everything that is printed on one challan. */
export function slipOf(challan: Prisma.ChallanGetPayload<{ include: typeof slipParts }>, setting: Setting | null): ChallanSlip {
  const s = challan.student;
  return {
    institute: { name: setting?.instituteName || "Academy Dost", address: setting?.address ?? "", phone: setting?.phone ?? "", email: setting?.email ?? "" },
    bank: { name: setting?.bankName ?? "", branch: setting?.bankBranch ?? "", title: setting?.bankAccountTitle ?? "", number: setting?.bankAccountNumber ?? "", iban: setting?.bankIban ?? "", note: setting?.paymentInstructions ?? "" },
    student: { name: s.user.name, father: s.guardianName ?? "", roll: s.admissionNo, course: s.course?.title ?? "" },
    challanNo: challan.challanNo, month: feePeriodLabel(challan), issued: challan.createdAt, due: challan.dueDate, items: challanItems(challan),
    amount: challan.amount, lateFee: challan.lateFee, paid: challan.paidAmount, owed: payableAmount(challan) - challan.paidAmount, paidOn: challan.paidDate, done: challan.status === "PAID", currency: setting?.currency ?? "PKR",
  };
}
export const slipColour = (setting: Setting | null) => shades(setting?.siteColor ?? null)?.main ?? "#0a5fe0";
