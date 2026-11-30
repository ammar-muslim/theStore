"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/contexts/AppContext";
import { formatEGP } from "@/lib/utils";
import CartSidebar from "./CartSidebar";
import type { Category } from "@/lib/types";

export default function Header() {
  const { user, loadUser, cartCount, cartTotal, cartOpen, setCartOpen, setMobileMenuOpen, mobileMenuOpen, showToast } = useApp();
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [megaMenu, setMegaMenu] = useState<number | null>(null);
  const [announcement] = useState("🚀 شحن مجاني للطلبات فوق 5,000 ج.م • الدفع عند الاستلام عبر واتساب • استبدال واسترجاع 14 يومًا");
  const router = useRouter();
  const megaMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((d) => setCategories(d.categories || []));
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    await loadUser();
    showToast("تم تسجيل الخروج بنجاح", "info");
    router.push("/");
  };

  return (
    <>
      {/* Announcement Bar */}
      <div className="bg-[#0f172a] text-white text-xs py-2 px-4 text-center font-medium hidden sm:block">
        {announcement}
      </div>

      <header className="sticky top-0 z-50 bg-white shadow-md">
        {/* Top bar */}
        <div className="max-w-[1400px] mx-auto px-4 py-3 flex items-center gap-4">
          {/* Mobile menu toggle */}
          <button
            className="lg:hidden text-slate-700 text-2xl"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="قائمة التنقل"
          >
            ☰
          </button>

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="bg-[#f37021] text-white font-black text-xl px-3 py-1.5 rounded-xl">
              2T
            </div>
            <div className="hidden sm:block">
              <div className="font-black text-lg leading-none text-slate-900">تو تك مصر</div>
              <div className="text-[10px] text-slate-500 leading-none">2Tech Egypt</div>
            </div>
          </Link>

          {/* Search */}
          <form onSubmit={handleSearch} className="flex-1 max-w-2xl">
            <div className="flex border-2 border-[#f37021] rounded-xl overflow-hidden">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث عن لابتوب، موبايل، تليفزيون..."
                className="flex-1 px-4 py-2.5 text-sm outline-none bg-slate-50"
                dir="rtl"
              />
              <button
                type="submit"
                className="bg-[#f37021] text-white px-5 font-bold hover:bg-[#d45f10] transition-colors"
              >
                🔍
              </button>
            </div>
          </form>

          {/* Actions */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Account */}
            <div className="relative group hidden md:block">
              <Link
                href={user ? "/account" : "/login"}
                className="flex flex-col items-center px-3 py-1.5 hover:text-[#f37021] transition-colors text-slate-700"
              >
                <span className="text-xl">👤</span>
                <span className="text-[11px] font-medium mt-0.5">
                  {user ? user.name.split(" ")[0] : "حسابي"}
                </span>
              </Link>
              {user && (
                <div className="absolute top-full left-0 mt-1 bg-white border border-slate-100 rounded-xl shadow-xl w-48 opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto transition-all py-2 z-50">
                  <Link href="/account" className="block px-4 py-2 hover:bg-slate-50 text-sm">
                    حسابي الشخصي
                  </Link>
                  <Link href="/account/orders" className="block px-4 py-2 hover:bg-slate-50 text-sm">
                    طلباتي
                  </Link>
                  {user.role === "ADMIN" && (
                    <Link href="/admin" className="block px-4 py-2 hover:bg-slate-50 text-sm text-[#f37021] font-semibold">
                      لوحة الإدارة
                    </Link>
                  )}
                  <hr className="my-1 border-slate-100" />
                  <button
                    onClick={handleLogout}
                    className="block w-full text-right px-4 py-2 hover:bg-red-50 text-sm text-red-600"
                  >
                    تسجيل الخروج
                  </button>
                </div>
              )}
            </div>

            {/* Cart */}
            <button
              onClick={() => setCartOpen(true)}
              className="relative flex flex-col items-center px-3 py-1.5 hover:text-[#f37021] transition-colors text-slate-700"
              aria-label={`السلة - ${cartCount} منتج`}
            >
              <span className="text-xl">🛒</span>
              {cartCount > 0 && (
                <span className="absolute -top-1 -left-1 bg-[#f37021] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
              <span className="text-[11px] font-medium mt-0.5 hidden sm:block">
                {cartCount > 0 ? formatEGP(cartTotal) : "السلة"}
              </span>
            </button>
          </div>
        </div>

        {/* Category Nav */}
        <nav className="hidden lg:block border-t border-slate-100 bg-white" ref={megaMenuRef}>
          <div className="max-w-[1400px] mx-auto px-4">
            <ul className="flex items-center gap-0">
              <li>
                <Link
                  href="/products?deals=1"
                  className="flex items-center gap-1 px-4 py-3 text-sm font-bold text-red-600 hover:bg-red-50 transition-colors"
                >
                  🔥 أحدث العروض
                </Link>
              </li>
              {categories.map((cat) => (
                <li
                  key={cat.id}
                  className="relative"
                  onMouseEnter={() => cat.children?.length ? setMegaMenu(cat.id) : setMegaMenu(null)}
                  onMouseLeave={() => setMegaMenu(null)}
                >
                  <Link
                    href={`/category/${cat.slug}`}
                    className={`flex items-center gap-1 px-4 py-3 text-sm font-semibold transition-colors whitespace-nowrap
                      ${megaMenu === cat.id ? "text-[#f37021] bg-orange-50" : "text-slate-700 hover:text-[#f37021] hover:bg-orange-50"}`}
                  >
                    {cat.name}
                    {cat.children && cat.children.length > 0 && (
                      <span className="text-[10px] text-slate-400">▾</span>
                    )}
                  </Link>

                  {/* Mega Menu Dropdown */}
                  {megaMenu === cat.id && cat.children && cat.children.length > 0 && (
                    <div className="absolute top-full right-0 bg-white border border-slate-100 shadow-2xl rounded-b-2xl rounded-tl-2xl py-4 px-6 w-64 z-50">
                      {cat.children.map((sub) => (
                        <Link
                          key={sub.id}
                          href={`/category/${sub.slug}`}
                          className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-orange-50 text-sm text-slate-700 hover:text-[#f37021] transition-colors"
                        >
                          <span>{sub.name}</span>
                          {sub.product_count !== undefined && sub.product_count > 0 && (
                            <span className="text-[11px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">
                              {sub.product_count}
                            </span>
                          )}
                        </Link>
                      ))}
                      <div className="mt-2 pt-2 border-t border-slate-100">
                        <Link
                          href={`/category/${cat.slug}`}
                          className="text-sm text-[#f37021] font-semibold hover:underline"
                        >
                          عرض كل {cat.name} ←
                        </Link>
                      </div>
                    </div>
                  )}
                </li>
              ))}
              <li className="mr-auto">
                <div className="flex items-center gap-2 px-4 py-3 text-sm text-slate-600">
                  <span className="text-green-600 font-bold">📞 16420</span>
                </div>
              </li>
            </ul>
          </div>
        </nav>
      </header>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="absolute top-0 right-0 h-full w-80 bg-white shadow-2xl overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b">
              <span className="font-bold text-lg">القائمة الرئيسية</span>
              <button onClick={() => setMobileMenuOpen(false)} className="text-2xl text-slate-500">✕</button>
            </div>
            <nav className="p-4">
              <Link href="/" className="block py-2 font-semibold text-[#f37021]" onClick={() => setMobileMenuOpen(false)}>الرئيسية</Link>
              <Link href="/products?deals=1" className="block py-2 font-semibold text-red-600" onClick={() => setMobileMenuOpen(false)}>🔥 أحدث العروض</Link>
              {categories.map((cat) => (
                <div key={cat.id}>
                  <Link
                    href={`/category/${cat.slug}`}
                    className="block py-2 font-semibold text-slate-800 border-b border-slate-100"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {cat.name}
                  </Link>
                  {cat.children?.map((sub) => (
                    <Link
                      key={sub.id}
                      href={`/category/${sub.slug}`}
                      className="block py-1.5 pr-4 text-sm text-slate-600"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      └ {sub.name}
                    </Link>
                  ))}
                </div>
              ))}
              <div className="mt-4 pt-4 border-t">
                {user ? (
                  <>
                    <Link href="/account" className="block py-2 text-slate-700" onClick={() => setMobileMenuOpen(false)}>👤 حسابي</Link>
                    <Link href="/account/orders" className="block py-2 text-slate-700" onClick={() => setMobileMenuOpen(false)}>📦 طلباتي</Link>
                    {user.role === "ADMIN" && (
                      <Link href="/admin" className="block py-2 text-[#f37021] font-bold" onClick={() => setMobileMenuOpen(false)}>⚙️ لوحة الإدارة</Link>
                    )}
                    <button onClick={() => { handleLogout(); setMobileMenuOpen(false); }} className="block py-2 text-red-600 w-full text-right">تسجيل الخروج</button>
                  </>
                ) : (
                  <>
                    <Link href="/login" className="block py-2 text-slate-700" onClick={() => setMobileMenuOpen(false)}>تسجيل الدخول</Link>
                    <Link href="/register" className="block py-2 text-[#f37021] font-bold" onClick={() => setMobileMenuOpen(false)}>إنشاء حساب جديد</Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        </div>
      )}

      {/* Cart Sidebar */}
      {cartOpen && <CartSidebar onClose={() => setCartOpen(false)} />}
    </>
  );
}
