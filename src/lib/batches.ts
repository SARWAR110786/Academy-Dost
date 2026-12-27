import { prisma } from "@/lib/prisma";

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
export const DAY_NAMES: Record<string, string> = { Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday", Sun: "Sunday" };

/** "Mon, Wed, Fri, 4:00 to 6:00 pm" */
export function whenText(b: { days: string[]; startTime: string | null; endTime: string | null }): string {
  const days = DAYS.filter((d) => b.days.includes(d));
  const dayText = days.length === 7 ? "Every day" : days.length === 6 && !days.includes("Sun") ? "Mon to Sat" : days.join(", ");
  const time = b.startTime && b.endTime ? `${clock(b.startTime)} to ${clock(b.endTime)}` : b.startTime ? `from ${clock(b.startTime)}` : "";
  return [dayText, time].filter(Boolean).join(", ") || "No time set";
}

export function clock(t: string): string {
  const [h, m] = t.split(":").map(Number);
  if (!Number.isFinite(h)) return t;
  return `${((h + 11) % 12) + 1}:${String(m || 0).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}

/** Two batches meet at the same time: a shared day and overlapping hours. Without hours, a shared day is enough. */
export function clash(a: { days: string[]; startTime: string | null; endTime: string | null }, b: { days: string[]; startTime: string | null; endTime: string | null }): boolean {
  if (!a.days.some((d) => b.days.includes(d))) return false;
  if (!a.startTime || !a.endTime || !b.startTime || !b.endTime) return Boolean(a.startTime && b.startTime && a.startTime === b.startTime);
  return a.startTime < b.endTime && b.startTime < a.endTime;
}

/** The batches of one course with their teacher, students and free seats. */
export async function batchesOf(courseId: string) {
  const rows = await prisma.batch.findMany({
    where: { courseId },
    orderBy: [{ status: "asc" }, { createdAt: "asc" }],
    include: {
      teachers: { where: { toDate: null }, include: { teacher: { include: { user: { select: { name: true } } } } } },
      _count: { select: { students: { where: { leftAt: null } }, attendance: true, challans: true, quizzes: true, assignments: true, assessments: true } },
    },
  });
  return rows.map((b) => ({
    ...b,
    teacher: b.teachers[0]?.teacher ?? null,
    count: b._count.students,
    free: b.seats == null ? null : Math.max(0, b.seats - b._count.students),
    full: b.seats != null && b._count.students >= b.seats,
    records: b._count.attendance + b._count.challans + b._count.quizzes + b._count.assignments + b._count.assessments,
  }));
}

export type CourseBatch = Awaited<ReturnType<typeof batchesOf>>[number];
