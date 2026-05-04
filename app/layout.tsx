import type { Metadata } from "next";

import { brand } from "@/lib/brand";

import "./globals.css";

export const metadata: Metadata = {
  title: brand.name,
  description: brand.description,
};

type RootLayoutProps = Readonly<{
  children: React.ReactNode;
}>;

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <body>
        <div className="site-backdrop" />
        {children}
      </body>
    </html>
  );
}
