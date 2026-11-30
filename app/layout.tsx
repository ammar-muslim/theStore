import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/contexts/AppContext";
import ToastContainer from "@/components/ui/ToastContainer";

export const metadata: Metadata = {
  title: "تو تك مصر | 2Tech Egypt – الإلكترونيات والأجهزة الذكية",
  description:
    "متجرك الأول للإلكترونيات في مصر. أحدث اللابتوبات والموبايلات والتليفزيونات والأجهزة المنزلية بضمان الوكيل والدفع عند الاستلام عبر واتساب.",
  keywords: "لابتوب, موبايل, تليفزيون, إلكترونيات, مصر, الدفع عند الاستلام, واتساب",
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
      </head>
      <body className="min-h-screen bg-[#f8fafc] text-[#0f172a]">
        <AppProvider>
          {children}
          <ToastContainer />
        </AppProvider>
      </body>
    </html>
  );
}
