import type { Metadata } from "next";
import { Readex_Pro } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

const readexPro = Readex_Pro({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-readex",
});

export const metadata: Metadata = {
  title: "نظام إدارة العملاء | وكالة نقرة",
  description: "نظام متكامل لإدارة العملاء والخدمات والتحصيل — وكالة نقرة",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" className={readexPro.variable}>
      <body
        className={`${readexPro.className} min-h-screen bg-[#eef2e9] text-[#202e28] antialiased`}
      >
        <div className="flex min-h-screen">
          <Sidebar />
          <main className="flex-1 mr-72 min-w-0 bg-[#eef2e9]">{children}</main>
        </div>
      </body>
    </html>
  );
}
