import { Suspense } from "react";
import { ProblemBanner } from "@/components/problem-banner";
import type { Metadata, Viewport } from "next";
import { ServiceWorkerRegister } from "@/components/service-worker-register";
import "@fontsource-variable/source-sans-3/wght.css";
import "@fontsource-variable/archivo/wdth.css";
import "./globals.css";
import { SITE_URL } from "@/lib/institute";

const SITE_TITLE = "Academy Dost | Institute management software";
const SITE_DESCRIPTION =
  "One portal for your institute, academy or school: students, fee challans, attendance, quizzes, assignments, results and reports. Separate logins for admin, teachers and students. Book a free demo.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  openGraph: { type: "website", url: "/", siteName: "Academy Dost", title: SITE_TITLE, description: SITE_DESCRIPTION, locale: "en_PK", images: ["/og-image.png"] },
  twitter: { card: "summary_large_image", title: SITE_TITLE, description: SITE_DESCRIPTION, images: ["/og-image.png"] },
  applicationName: "Academy Dost",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Academy Dost",
    statusBarStyle: "default",
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  formatDetection: { telephone: false },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/icons/icon-192.png",
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const instant = false;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
      </head>
      <body className="min-h-full flex flex-col">
        <Suspense fallback={null}>
          <ProblemBanner />
        </Suspense>
        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
