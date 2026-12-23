import Script from "next/script";
import "./site.css";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Script src="/site/site.js" strategy="afterInteractive" />
    </>
  );
}
