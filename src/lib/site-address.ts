import { SITE_URL } from "@/lib/institute";

/** Names under theskilltek.com that SkillTek uses or may use itself. */
export const RESERVED = new Set("www academy academydost app admin api mail email webmail smtp imap pop ftp cpanel panel hpanel ns ns1 ns2 blog shop store pos media mediasolution mediasolutions portal login student teacher support help status test dev staging demo cdn static assets files img images docs quiz aiquiz skilltek theskilltek institute autodiscover autoconfig".split(" "));
export const SITE_NAME = /^[a-z0-9](?:[a-z0-9-]{1,38})[a-z0-9]$/;

const own = new URL(SITE_URL).hostname;
/** academydost.theskilltek.com → theskilltek.com. On a developer's computer: localhost. */
export const PARENT = own.split(".").length > 2 ? own.slice(own.indexOf(".") + 1) : own;

/** easytech.theskilltek.com → easytech. Empty for the main address and for every name that is not an institute's. */
export function siteOfHost(host: string | null | undefined): string {
  const name = (host ?? "").toLowerCase().replace(/:\d+$/, "");
  if (name === own || !name.endsWith(`.${PARENT}`)) return "";
  const first = name.slice(0, -PARENT.length - 1);
  return SITE_NAME.test(first) && !RESERVED.has(first) ? first : "";
}

export async function requestHost(): Promise<string> {
  const { headers } = await import("next/headers");
  const h = await headers();
  return h.get("x-forwarded-host") ?? h.get("host") ?? "";
}

/** Where the institute's website is. Before the own address is connected, it is a page of Academy Dost. */
export const siteUrl = (i: { slug: string; addressLive: boolean }) => (i.addressLive ? `https://${i.slug}.${PARENT}` : `${SITE_URL}/i/${i.slug}`);
export const loginUrl = (i: { slug: string; addressLive: boolean }) => (i.addressLive ? `https://${i.slug}.${PARENT}/login` : `${SITE_URL}/login?i=${i.slug}`);
