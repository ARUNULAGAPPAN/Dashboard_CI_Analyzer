import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

export const metadata: Metadata = {
  title: "CI Classifier — Failure Intelligence Dashboard",
  description: "AI-powered CI/CD pipeline failure classification and analysis",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 antialiased">
        <Sidebar />
        <div className="pl-60 min-h-screen flex flex-col">
          {children}
        </div>
      </body>
    </html>
  );
}
