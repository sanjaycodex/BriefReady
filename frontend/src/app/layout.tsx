import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BriefReady — From unclear client requests to verified project scope",
  description:
    "Paste a client message. BriefReady separates what is confirmed from what is unclear or missing, quotes the client's own words, and drafts the questions to ask next.",
  openGraph: {
    title: "BriefReady — Verified project scope from client messages",
    description:
      "BriefReady identifies gaps in client requests. It quotes the client's exact words and never guesses.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={plusJakartaSans.variable}
      suppressHydrationWarning
    >
      <body className="flex min-h-screen flex-col antialiased">{children}</body>
    </html>
  );
}
