import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Saved Brief — BriefReady",
  robots: {
    index: false,
    follow: false,
  },
};

export default function SavedBriefLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
