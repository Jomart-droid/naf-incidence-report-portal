import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Nigerian Armed Forces Incidence Report Portal",
  description: "A private channel for reporting maltreatment, abuse, intimidation, harassment and misconduct involving Nigerian Armed Forces personnel.",
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
  openGraph: {
    title: "Nigerian Armed Forces Incidence Report Portal",
    description: "Report safely. Stay anonymous.",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Nigerian Armed Forces Incidence Report Portal" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nigerian Armed Forces Incidence Report Portal",
    description: "Report safely. Stay anonymous.",
    images: ["/og.png"],
  },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
