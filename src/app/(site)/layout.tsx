import Script from "next/script";
import "./site.css";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* The installed app never shows the website: it goes to the login. */}
      <script dangerouslySetInnerHTML={{ __html: `if(matchMedia("(display-mode:standalone),(display-mode:fullscreen),(display-mode:minimal-ui)").matches||navigator.standalone)location.replace("/login")` }} />
      {children}
      <Script src="/site/site.js" strategy="afterInteractive" />
    </>
  );
}
