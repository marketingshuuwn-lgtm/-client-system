import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "نظام إدارة العملاء",
  description: "نظام متكامل لإدارة العملاء والخدمات والتحصيل",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable}>
      <body className="min-h-screen bg-ink-50 text-ink-900 antialiased">
        <div className="flex min-h-screen">
          <Sidebar />
          <main className="flex-1 mr-72 min-w-0">{children}</main>
        </div>
      </body>
    </html>
  );
}
