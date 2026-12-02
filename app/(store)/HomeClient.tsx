"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Banknote, Flame, Gamepad2, Gift, Laptop, RotateCcw, ShieldCheck, Smartphone, Snowflake, Sparkles, Star, Store, Truck, Tv, Wifi } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import ProductCard from "@/components/product/ProductCard";
import type { Banner, Product, Category } from "@/lib/types";

const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

interface Props {
  heroBanners: Banner[];
  promoBanners: Banner[];
  featuredProducts: Product[];
  dealProducts: Product[];
  newProducts: Product[];
  categories: Category[];
}

function HeroSlider({ banners }: { banners: Banner[] }) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (banners.length <= 1) return;
    const t = setInterval(() => setCurrent((c) => (c + 1) % banners.length), 5000);
    return () => clearInterval(t);
  }, [banners.length]);

  if (!banners.length) return null;
  const banner = banners[current];

  return (
    <div className="relative overflow-hidden rounded-2xl" style={{ background: banner.bg_color }}>
      <div className="relative h-[280px] sm:h-[380px] md:h-[460px] flex items-center">
        {/* Background image */}
        <div className="absolute inset-0 opacity-30">
          <Image src={banner.image_url} alt="" fill className="object-cover" unoptimized />
        </div>

        {/* Content */}
        <div className="relative z-10 p-8 md:p-14 max-w-xl">
          {banner.badge_text && (
            <span className="inline-block bg-[#137c72] text-white text-xs font-bold px-3 py-1 rounded-full mb-4 shadow-lg">
              {banner.badge_text}
            </span>
          )}
          <h1 className="text-white font-black text-2xl sm:text-3xl md:text-4xl leading-tight mb-3">
            {banner.title}
          </h1>
          {banner.subtitle && (
            <p className="text-white/80 text-sm sm:text-base leading-relaxed mb-6">
              {banner.subtitle}
            </p>
          )}
          {banner.cta_link && (
            <Link
              href={banner.cta_link}
              className="inline-flex items-center gap-2 bg-[#137c72] hover:bg-[#0b5e58] text-white font-bold px-6 py-3 rounded-xl transition-all duration-200 shadow-xl hover:scale-105"
            >
              {banner.cta_text || "تسوّق الآن"}
              <span>←</span>
            </Link>
          )}
        </div>
      </div>

      {/* Indicators */}
      {banners.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {banners.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`h-2 rounded-full transition-all ${i === current ? "w-6 bg-[#137c72]" : "w-2 bg-white/50"}`}
              aria-label={`الشريحة ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function SectionHeader({ title, subtitle, link, Icon }: { title: string; subtitle?: string; link?: string; Icon?: LucideIcon }) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <h2 className="flex items-center gap-2 text-xl sm:text-2xl font-black text-slate-900">
          {Icon && <Icon size={21} strokeWidth={1.9} className="text-[#137c72]" aria-hidden="true" />}
          {title}
        </h2>
        {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      {link && (
        <Link
          href={link}
          className="text-sm font-semibold text-[#137c72] hover:underline flex items-center gap-1 shrink-0"
        >
          عرض الكل <ArrowLeft size={15} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

export default function HomeClient({
  heroBanners,
  promoBanners,
  featuredProducts,
  dealProducts,
  newProducts,
  categories,
}: Props) {
  return (
    <div className="max-w-[1400px] mx-auto px-4 py-6 space-y-14">
      {/* Hero */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <HeroSlider banners={heroBanners} />
        </div>
        <div className="flex flex-col gap-4">
          {promoBanners.slice(0, 2).map((b) => (
            <Link
              key={b.id}
              href={b.cta_link}
              className="relative rounded-2xl overflow-hidden h-32 sm:h-40 md:flex-1 flex items-end p-4 hover:scale-[1.02] transition-transform"
              style={{ background: b.bg_color }}
            >
              <div className="absolute inset-0 opacity-20">
                <Image src={b.image_url} alt="" fill className="object-contain" unoptimized />
              </div>
              <div className="relative z-10">
                {b.badge_text && (
                  <span className="text-[10px] text-[#137c72] bg-[#137c72]/10 px-2 py-0.5 rounded-full font-bold border border-[#137c72]/30">
                    {b.badge_text}
                  </span>
                )}
                <div className="text-white font-bold text-sm mt-1 line-clamp-2">{b.title}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Category bubbles */}
      <section>
        <SectionHeader title="تسوق حسب الفئة" />
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {categories.slice(0, 6).map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="flex flex-col items-center gap-2 p-4 bg-white rounded-2xl border border-slate-100 hover:border-[#137c72] hover:shadow-md transition-all group text-center"
            >
              <div className="text-slate-500 transition-transform group-hover:scale-110" aria-hidden="true">
                {cat.slug.includes("laptop") || cat.slug.includes("computer") ? <Laptop size={28} strokeWidth={1.6} />
                  : cat.slug.includes("mobile") ? <Smartphone size={28} strokeWidth={1.6} />
                  : cat.slug.includes("tv") ? <Tv size={28} strokeWidth={1.6} />
                  : cat.slug.includes("appliance") ? <Snowflake size={28} strokeWidth={1.6} />
                  : cat.slug.includes("gaming") ? <Gamepad2 size={28} strokeWidth={1.6} />
                  : <Wifi size={28} strokeWidth={1.6} />}
              </div>
              <span className="text-xs font-bold text-slate-700 group-hover:text-[#137c72] transition-colors leading-tight">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Benefits bar */}
      <section className="bg-gradient-to-l from-[#eaf6f3] to-[#fff] border border-[#137c72]/20 rounded-2xl px-6 py-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { Icon: Truck, title: DEMO_MODE ? "تجربة الطلب" : "التوصيل", desc: DEMO_MODE ? "محاكاة خطوات الطلب دون توصيل فعلي" : "تظهر رسوم التوصيل في ملخص الطلب" },
            { Icon: RotateCcw, title: "الاستبدال والاسترجاع", desc: DEMO_MODE ? "لا توجد مشتريات فعلية في نسخة العرض" : "راجع الشروط قبل إرسال الطلب" },
            { Icon: ShieldCheck, title: "مواصفات واضحة", desc: "راجع التفاصيل المتاحة في صفحة المنتج" },
            { Icon: Banknote, title: DEMO_MODE ? "بدون دفع" : "الدفع", desc: DEMO_MODE ? "لا يتم تحصيل أي أموال" : "الدفع عند الاستلام" },
          ].map(({ Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-3">
              <Icon size={22} strokeWidth={1.7} className="shrink-0 text-[#137c72]" aria-hidden="true" />
              <div>
                <div className="font-bold text-sm text-slate-800">{title}</div>
                <div className="text-xs text-slate-500 leading-relaxed">{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Flash Deals */}
      {dealProducts.length > 0 && (
        <section>
          <SectionHeader
            title="أحدث العروض"
            subtitle="العروض النشطة عند توفرها"
            link="/products?deals=1"
            Icon={Flame}
          />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {dealProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section>
          <SectionHeader
            title="اختيارات مدار"
            subtitle="مجموعة مختارة من أقسام المتجر"
            link="/products?featured=1"
            Icon={Star}
          />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {featuredProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* New Arrivals */}
      {newProducts.length > 0 && (
        <section>
          <SectionHeader
            title="أحدث المنتجات"
            subtitle="أحدث الإضافات إلى الكتالوج"
            link="/products?new=1"
            Icon={Sparkles}
          />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {newProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Store Highlights */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            Icon: Store,
            title: "تصفّح الكتالوج",
            desc: "قارن بين المنتجات حسب الفئة والمواصفات والسعر المعروض.",
            link: "/products",
            linkText: "عرض المنتجات",
          },
          {
            Icon: Smartphone,
            title: DEMO_MODE ? "جرّب السلة والطلب" : "تابع طلباتك",
            desc: DEMO_MODE ? "أضف المنتجات إلى السلة وانتقل إلى محاكاة إتمام الطلب." : "أنشئ حسابًا لمراجعة الطلبات المسجلة وبيانات حسابك.",
            link: DEMO_MODE ? "/products" : "/account",
            linkText: DEMO_MODE ? "تصفّح المنتجات" : "حسابي",
          },
          {
            Icon: Gift,
            title: DEMO_MODE ? "عن نسخة العرض" : "تحتاج مساعدة؟",
            desc: DEMO_MODE ? "تعرف على حدود التجربة وما يحدث عند إتمام الطلب." : "أرسل استفسارك إلى إدارة المتجر من نموذج التواصل.",
            link: DEMO_MODE ? "/faq" : "/contact",
            linkText: DEMO_MODE ? "الأسئلة الشائعة" : "تواصل معنا",
          },
        ].map((item) => (
          <div
            key={item.title}
            className="bg-white rounded-2xl border border-slate-100 p-6 hover:shadow-lg transition-shadow"
          >
            <item.Icon size={28} strokeWidth={1.7} className="mb-3 text-[#137c72]" aria-hidden="true" />
            <h3 className="font-black text-lg text-slate-900 mb-2">{item.title}</h3>
            <p className="text-sm text-slate-500 leading-relaxed mb-4">{item.desc}</p>
            <Link
              href={item.link}
              className="text-sm font-semibold text-[#137c72] hover:underline"
            >
              {item.linkText} <ArrowLeft size={14} className="inline" aria-hidden="true" />
            </Link>
          </div>
        ))}
      </section>
    </div>
  );
}
