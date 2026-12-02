import Image from "next/image";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ChartNoAxesCombined, FolderTree, Home, Images, Package, Settings, ShoppingCart, Users } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { STORE_BRAND } from "@/lib/brand";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    redirect("/login");
  }

  const navigation = [
    { href: "/admin", label: "لوحة المؤشرات", Icon: ChartNoAxesCombined },
    { href: "/admin/products", label: "المنتجات", Icon: Package },
    { href: "/admin/categories", label: "التصنيفات", Icon: FolderTree },
    { href: "/admin/orders", label: "الطلبات", Icon: ShoppingCart },
    { href: "/admin/customers", label: "العملاء", Icon: Users },
    { href: "/admin/banners", label: "البانرات والعروض", Icon: Images },
    { href: "/admin/settings", label: "إعدادات المتجر", Icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-[#123c3b] text-white shrink-0 hidden md:flex flex-col">
        <div className="p-5 border-b border-slate-700">
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center"><Image src="/images/madar-icon.svg" alt="شعار مدار" width={44} height={44} className="h-11 w-11 rounded-xl" /></div>
            <div>
              <div className="font-black text-sm text-white">{STORE_BRAND.name}</div>
              <div className="text-[11px] text-slate-400">لوحة الإدارة</div>
            </div>
          </div>
          <div className="mt-3 text-xs text-slate-400">
            مرحبًا، {user.name}
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navigation.map(({ href, label, Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-300 transition-all hover:bg-slate-800 hover:text-white"
            >
              <Icon size={17} strokeWidth={1.7} aria-hidden="true" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-700 space-y-2">
          <Link href="/" className="flex items-center gap-2 px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors">
            <Home size={16} aria-hidden="true" />عودة للمتجر
          </Link>
        </div>
      </aside>

      <nav aria-label="تنقل الإدارة" className="fixed inset-x-0 bottom-0 z-40 flex gap-2 overflow-x-auto border-t border-slate-700 bg-[#123c3b] p-2 md:hidden">
        {navigation.map(({ href, label, Icon }) => (
          <Link key={href} href={href} className="flex shrink-0 items-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800">
            <Icon size={15} strokeWidth={1.7} aria-hidden="true" />
            {label}
          </Link>
        ))}
      </nav>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto pb-16 md:pb-0">
        {/* Top bar */}
        <div className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
          <span className="text-sm text-slate-500 font-medium">{STORE_BRAND.name} — لوحة الإدارة</span>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-slate-600">{user.email}</span>
            <span className="bg-[#137c72] text-white text-xs font-bold px-2 py-0.5 rounded-full">مدير</span>
          </div>
        </div>

        <div className="p-6">
          {process.env.NEXT_PUBLIC_DEMO_MODE === "true" && (
            <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              نسخة عرض تجريبية — لوحة الإدارة للمعاينة فقط، والتعديلات غير مفعّلة.
            </div>
          )}
          {children}
        </div>
      </main>
    </div>
  );
}


