import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "NEXORA — Energy Beyond Limits",
  description:
    "Explore the NEXORA energy collection in 3D. Discover Dark Matter, Cryo and Toxic.",
  icons: { icon: "/art/symbol.png" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
