import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EKZ Grid Receptionist — $297/mo 24/7",
  description:
    "Build a 24/7 AI receptionist from a Google Business Profile or website URL. $297/month.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
