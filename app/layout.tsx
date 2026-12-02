import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/contexts/AppContext";
import ToastContainer from "@/components/ui/ToastContainer";
import { STORE_BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: `${STORE_BRAND.name} | أجهزة وتقنية في مصر`,
  description:
    "تصفّح أجهزة الحوسبة والهواتف والصوتيات والأجهزة المنزلية. راجع مواصفات المنتج والسعر وخيارات الطلب قبل التأكيد.",
  keywords: "لابتوب, موبايل, تليفزيون, إلكترونيات, مصر, مدار للإلكترونيات, تسوق أونلاين",
  icons: { icon: "/images/madar-icon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
      </head>
      <body className="min-h-screen bg-[#f5f8f7] text-[#123c3b]">
        <AppProvider>
          {children}
          <ToastContainer />
        </AppProvider>
      </body>
    </html>
  );
}
