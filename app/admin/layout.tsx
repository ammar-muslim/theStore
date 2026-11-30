import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-slate-100 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-[#0f172a] text-white shrink-0 hidden md:flex flex-col">
        <div className="p-5 border-b border-slate-700">
          <div className="flex items-center gap-2">
            <div className="bg-[#f37021] text-white font-black text-lg px-2.5 py-1 rounded-lg">2T</div>
            <div>
              <div className="font-black text-sm text-white">تو تك مصر</div>
              <div className="text-[11px] text-slate-400">لوحة الإدارة</div>
            </div>
          </div>
          <div className="mt-3 text-xs text-slate-400">
            مرحبًا، {user.name}
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {[
            { href: "/admin", label: "📊 لوحة المؤشرات", exact: true },
            { href: "/admin/products", label: "📦 المنتجات" },
            { href: "/admin/categories", label: "📂 التصنيفات" },
            { href: "/admin/orders", label: "🛒 الطلبات" },
            { href: "/admin/customers", label: "👥 العملاء" },
            { href: "/admin/banners", label: "🖼️ البانرات والعروض" },
            { href: "/admin/settings", label: "⚙️ إعدادات المتجر" },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:bg-slate-800 hover:text-white transition-all"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-700 space-y-2">
          <Link href="/" className="flex items-center gap-2 px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors">
            🏠 عودة للمتجر
          </Link>
        </div>
      </aside>

      <nav aria-label="تنقل الإدارة" className="fixed inset-x-0 bottom-0 z-40 flex gap-2 overflow-x-auto border-t border-slate-700 bg-[#0f172a] p-2 md:hidden">
        {[
          ["/admin", "المؤشرات"],
          ["/admin/products", "المنتجات"],
          ["/admin/categories", "التصنيفات"],
          ["/admin/orders", "الطلبات"],
          ["/admin/customers", "العملاء"],
          ["/admin/banners", "البانرات"],
          ["/admin/settings", "الإعدادات"],
        ].map(([href, label]) => (
          <Link key={href} href={href} className="shrink-0 rounded-md px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800">
            {label}
          </Link>
        ))}
      </nav>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto pb-16 md:pb-0">
        {/* Top bar */}
        <div className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
          <span className="text-sm text-slate-500 font-medium">تو تك مصر — لوحة التحكم الإدارية</span>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-slate-600">{user.email}</span>
            <span className="bg-[#f37021] text-white text-xs font-bold px-2 py-0.5 rounded-full">مدير</span>
          </div>
        </div>

        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
