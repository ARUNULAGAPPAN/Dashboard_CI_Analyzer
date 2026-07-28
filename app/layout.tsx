import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

export const metadata: Metadata = {
  title: "CI Classifier: Failure Intelligence",
  description: "AI-powered CI/CD pipeline failure classification and analysis",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <Sidebar />
        <div className="pl-64 min-h-screen flex flex-col bg-[#f4f6f9]">
          {children}
        </div>
      </body>
    </html>
  );
}
