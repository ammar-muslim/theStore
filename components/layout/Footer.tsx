import Image from "next/image";
import Link from "next/link";
import { Banknote, Headphones, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { STORE_BRAND } from "@/lib/brand";

const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

export default function Footer() {
  return (
    <footer className="bg-[#123c3b] text-slate-300 mt-16">
      <div className="max-w-[1400px] mx-auto px-4 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="inline-flex items-center"><Image src="/images/madar-icon.svg" alt="شعار مدار" width={44} height={44} className="h-11 w-11 rounded-xl" /></div>
            <div>
              <div className="font-black text-xl text-white leading-none">{STORE_BRAND.name}</div>
              <div className="text-xs text-slate-400">{STORE_BRAND.latinName}</div>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-slate-400">
            أجهزة وتقنيات للاستخدام اليومي، مع مواصفات وأسعار موضحة في صفحات المنتجات.
          </p>
          <div className="mt-4 space-y-1 text-sm">
            <Link href={DEMO_MODE ? "/faq" : "/contact"} className="text-white underline-offset-4 hover:underline">{DEMO_MODE ? "عن تجربة العرض" : "تواصل عبر نموذج الرسائل"}</Link>
          </div>
        </div>

        {/* Shop */}
        <div>
          <h3 className="text-white font-bold mb-4 text-base">تسوق</h3>
          <ul className="space-y-2 text-sm">
            {[
              ["كمبيوتر ولابتوب", "/category/computers-laptops"],
              ["موبايل وتابلت", "/category/mobile-tablet"],
              ["تليفزيونات وصوتيات", "/category/tv-audio"],
              ["أجهزة منزلية وتكييفات", "/category/home-appliances"],
              ["ألعاب الفيديو والجيمنج", "/category/gaming"],
              ["شبكات وملحقات", "/category/networking-accessories"],
              ["أحدث العروض", "/products?deals=1"],
            ].map(([label, href]) => (
              <li key={href}>
                <Link href={href} className="hover:text-[#137c72] hover:translate-x-1 transition-all inline-block">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Help */}
        <div>
          <h3 className="text-white font-bold mb-4 text-base">خدمة العملاء</h3>
          <ul className="space-y-2 text-sm">
            {[
              ["من نحن", "/about"],
              ["تواصل معنا", "/contact"],
              ["الأسئلة الشائعة", "/faq"],
              ["سياسة الاسترجاع", "/return-policy"],
              ["سياسة الخصوصية", "/privacy"],
              ["الشروط والأحكام", "/terms"],
              ["فروعنا", "/branches"],
            ].map(([label, href]) => (
              <li key={href}>
                <Link href={href} className="hover:text-[#137c72] transition-colors">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Features */}
        <div>
          <h3 className="text-white font-bold mb-4 text-base">معلومات المتجر</h3>
          <ul className="space-y-3 text-sm">
            {[
              { Icon: Truck, text: DEMO_MODE ? "لا يوجد توصيل فعلي — هذه نسخة عرض" : "تظهر رسوم التوصيل قبل تأكيد الطلب" },
              { Icon: RotateCcw, text: DEMO_MODE ? "لا توجد مشتريات فعلية أو طلبات حقيقية" : "راجع شروط الاستبدال قبل إتمام الطلب" },
              { Icon: ShieldCheck, text: "تحقق من تفاصيل الضمان لكل منتج" },
              { Icon: Banknote, text: DEMO_MODE ? "لا توجد عملية دفع أو تحصيل أموال" : "الدفع نقدًا عند الاستلام" },
              { Icon: Headphones, text: DEMO_MODE ? "راجع الأسئلة الشائعة حول نسخة العرض" : "أرسل استفسارك من صفحة التواصل" },
            ].map(({ Icon, text }) => (
              <li key={text} className="flex items-start gap-2">
                <Icon size={16} strokeWidth={1.7} className="mt-0.5 shrink-0 text-slate-400" aria-hidden="true" />
                <span className="text-slate-400">{text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-slate-800 py-4 px-4">
        <div className="max-w-[1400px] mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <span>© {new Date().getFullYear()} {STORE_BRAND.name}. جميع الحقوق محفوظة.</span>
          <div className="flex items-center gap-3">
            <span className="bg-slate-700 text-slate-300 px-3 py-1 rounded-lg font-semibold">{DEMO_MODE ? "عرض تجريبي" : "الدفع عند الاستلام"}</span>
            <span className="bg-slate-700 text-slate-300 px-3 py-1 rounded-lg font-semibold">{DEMO_MODE ? "بدون دفع أو واتساب" : "واتساب"}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}


