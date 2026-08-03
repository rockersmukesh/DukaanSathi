import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DukaanSathi — Your business, in rhythm",
  description: "A calmer back office for everyday retail businesses."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
