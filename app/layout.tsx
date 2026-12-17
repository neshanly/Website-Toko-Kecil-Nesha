import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "toko kecil nesha ♡",
  description: "Your little space for premium digital needs.",
};
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="id"><body>{children}</body></html>;
}