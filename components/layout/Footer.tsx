import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-[#0f172a] text-slate-300 mt-16">
      <div className="max-w-[1400px] mx-auto px-4 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="bg-[#f37021] text-white font-black text-xl px-3 py-1.5 rounded-xl">2T</div>
            <div>
              <div className="font-black text-xl text-white leading-none">تو تك مصر</div>
              <div className="text-xs text-slate-400">2Tech Egypt</div>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-slate-400">
            وجهتك الأولى للإلكترونيات والأجهزة الذكية في مصر. نوفر أفضل المنتجات بضمان الوكيل الرسمي والدفع عند الاستلام.
          </p>
          <div className="mt-4 space-y-1 text-sm">
            <div className="text-white font-semibold">📞 16420</div>
            <div className="text-slate-400">support@2tech.eg</div>
            <div className="text-slate-400">السبت – الخميس: 9ص – 10م</div>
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
              ["أحدث العروض 🔥", "/products?deals=1"],
            ].map(([label, href]) => (
              <li key={href}>
                <Link href={href} className="hover:text-[#f37021] hover:translate-x-1 transition-all inline-block">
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
                <Link href={href} className="hover:text-[#f37021] transition-colors">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Features */}
        <div>
          <h3 className="text-white font-bold mb-4 text-base">لماذا تو تك مصر؟</h3>
          <ul className="space-y-3 text-sm">
            {[
              ["🚀", "توصيل خلال 2-5 أيام عمل"],
              ["🔄", "استبدال واسترجاع 14 يومًا"],
              ["🛡️", "ضمان الوكيل الرسمي"],
              ["💵", "الدفع نقدًا عند الاستلام"],
              ["🏪", "أكثر من 6 فروع على مستوى الجمهورية"],
              ["📞", "دعم فني متخصص على مدار الأسبوع"],
            ].map(([icon, text]) => (
              <li key={text} className="flex items-start gap-2">
                <span className="shrink-0 mt-0.5">{icon}</span>
                <span className="text-slate-400">{text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-slate-800 py-4 px-4">
        <div className="max-w-[1400px] mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <span>© {new Date().getFullYear()} تو تك مصر | 2Tech Egypt. جميع الحقوق محفوظة.</span>
          <div className="flex items-center gap-3">
            <span className="bg-slate-700 text-slate-300 px-3 py-1 rounded-lg font-semibold">الدفع عند الاستلام</span>
            <span className="bg-slate-700 text-slate-300 px-3 py-1 rounded-lg font-semibold">واتساب</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
