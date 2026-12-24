import { SignJWT, jwtVerify } from "jose";
import { getSecret } from "@/lib/session";

export const OWNER_COOKIE = "academydost_owner";
const AUDIENCE = "academydost-owner";

/** `mark` changes with the password, so a new password signs every older session out. */
export type OwnerToken = { id: string; mark: string };

export async function signOwner(token: OwnerToken): Promise<string> {
  return new SignJWT(token).setProtectedHeader({ alg: "HS256" }).setAudience(AUDIENCE).setIssuedAt().setExpirationTime("7d").sign(getSecret());
}

export async function verifyOwner(token: string): Promise<OwnerToken | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret(), { audience: AUDIENCE });
    return { id: String(payload.id), mark: String(payload.mark) };
  } catch {
    return null;
  }
}
