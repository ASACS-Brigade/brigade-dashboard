import type { Metadata } from "next";
import { ToastProvider } from "@/components/dashboard/toast";
import "./globals.css";

export const metadata: Metadata = {
  title: "Brigade Dashboard",
  description:
    "Admin dashboard for Boys & Girls Brigade Surulere website content and operations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-slate-100">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
