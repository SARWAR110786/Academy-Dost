/** What a person typed in the first box of the login: an email, a phone number or a roll number. */
export function readSignInName(text: string): { kind: "email" | "phone" | "roll"; value: string } {
  const v = text.trim();
  if (v.includes("@")) return { kind: "email", value: v.toLowerCase() };
  // 0300 1234567, +92 300 1234567 and 0092 300 1234567 are the same number. Its last ten digits are compared.
  if (/^\+?[\d\s()-]+$/.test(v)) {
    const m = /^(?:0092|92|0)?([1-9]\d{9})$/.exec(v.replace(/\D/g, ""));
    if (m) return { kind: "phone", value: m[1] };
  }
  return { kind: "roll", value: v.toUpperCase() };
}

/** Everybody can know a phone or roll number, so it may not be the password. */
export function isKnownNumber(password: string, ...known: (string | null | undefined)[]): boolean {
  const same = (s: string) => { const n = readSignInName(s); return n.kind === "phone" ? n.value : s.toUpperCase().replace(/[^A-Z0-9]/g, ""); };
  const p = same(password);
  return p !== "" && known.some((k) => k && same(k) === p);
}
