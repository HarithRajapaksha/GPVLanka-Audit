import type { Metadata } from "next";
import { AuditProvider } from "@/context/AuditContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "GPV Lanka (Pvt) Ltd — Internal Audit Management System",
  description:
    "Interactive internal quality, process & 5S audit management demo across 15 GPV Lanka manufacturing departments.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-100 text-slate-900">
        <AuditProvider>{children}</AuditProvider>
      </body>
    </html>
  );
}
