import { createHash } from "node:crypto";
import { importJWK, jwtVerify, type CryptoKey, type JWK } from "jose";

/**
 * Only the SkillTek admin portal may manage institutes. It signs every request with its private key; the public half is
 * at theskilltek.com. So the two sites share no password and no database.
 */
export const SKILLTEK_URL = process.env.SKILLTEK_URL || "https://theskilltek.com";
const KEY_URL = `${SKILLTEK_URL}/api/academy-dost/key`;

let known: { key: CryptoKey | Uint8Array; until: number } | null = null;
const used = new Map<string, number>();

async function publicKey(fresh: boolean) {
  if (!fresh && known && known.until > Date.now()) return known.key;
  const res = await fetch(KEY_URL, { cache: "no-store", redirect: "error", headers: { "user-agent": "AcademyDost/1.0" }, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`SkillTek key: ${res.status}`);
  const jwk = (await res.json()) as JWK;
  if (jwk.kty !== "OKP" || jwk.crv !== "Ed25519") throw new Error("SkillTek key: wrong kind");
  known = { key: await importJWK({ kty: jwk.kty, crv: jwk.crv, x: jwk.x }, "EdDSA"), until: Date.now() + 10 * 60_000 };
  return known.key;
}

/** True when SkillTek signed exactly this body, within the last minute, and it was not sent before. */
export async function signedBySkillTek(header: string | null, body: string): Promise<boolean> {
  const token = /^Bearer (\S+)$/.exec(header ?? "")?.[1];
  if (!token) return false;
  const check = async (fresh: boolean) =>
    (await jwtVerify(token, await publicKey(fresh), { algorithms: ["EdDSA"], issuer: "skilltek", audience: "academydost-institutes", maxTokenAge: "60s", clockTolerance: 5, requiredClaims: ["exp", "jti", "body"] })).payload;
  let payload;
  try {
    payload = await check(false);
  } catch (error) {
    // SkillTek may have a new key. Ask once more, but only for a wrong signature.
    if ((error as { code?: string }).code !== "ERR_JWS_SIGNATURE_VERIFICATION_FAILED") {
      if (!(error as { code?: string }).code) throw error;
      return false;
    }
    try { payload = await check(true); } catch { return false; }
  }
  if (payload.body !== createHash("sha256").update(body).digest("hex")) return false;
  const now = Date.now();
  for (const [id, until] of used) if (until < now) used.delete(id);
  if (used.has(payload.jti as string)) return false;
  used.set(payload.jti as string, now + 120_000);
  return true;
}
