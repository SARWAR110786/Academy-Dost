/** Roll numbers: the institute's own code, the year, the course and the student's number, e.g. CA-26-001-01. */
export const INSTITUTE_CODE_RE = /^[A-Z]{2,4}$/;

/** Two-digit year, e.g. 26 — the second part of CA-26-001-01. */
export function rollYear(date: Date = new Date()): string {
  return String(date.getFullYear()).slice(-2);
}

/** Numeric course codes are always three digits (32 -> 032, 7 -> 007). */
export function normalizeRollCourseCode(code: string): string {
  const value = String(code ?? "").trim().toUpperCase();
  if (/^\d+$/.test(value)) return value.padStart(3, "0");
  return value || "GEN";
}

export function rollPrefix(institute: string, year: string, code: string): string {
  return `${institute}-${year}-${normalizeRollCourseCode(code)}-`;
}

export function formatRollNo(
  institute: string,
  year: string,
  code: string,
  serial: number,
): string {
  return `${rollPrefix(institute, year, code)}${String(serial).padStart(2, "0")}`;
}

export function parseRollSerial(rollNo: string, prefix: string): number {
  if (!rollNo.startsWith(prefix)) return 0;
  const serial = Number.parseInt(rollNo.slice(prefix.length), 10);
  return Number.isFinite(serial) ? serial : 0;
}
