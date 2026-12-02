import { getDb } from "@/lib/db";
import { getAllOrders } from "@/lib/store-queries";
import { formatEGP, ORDER_STATUS_LABELS } from "@/lib/utils";
import Link from "next/link";
import { AlertTriangle, Banknote, CheckCircle2, Clock3, Mail, Package, ShoppingCart, Users, BadgeCheck } from "lucide-react";

export default async function AdminDashboard() {
  const db = await getDb();

  const revenueRow = await db.prepare(`
    SELECT
      COALESCE(SUM(CASE WHEN status != 'CANCELLED' THEN total ELSE 0 END), 0) AS revenue,
      COUNT(*) AS total_orders,
      SUM(CASE WHEN status = 'PENDING' THEN 1 ELSE 0 END) AS pending,
      SUM(CASE WHEN status = 'DELIVERED' THEN 1 ELSE 0 END) AS delivered
    FROM orders
  `).get() as Record<string, number>;

  const productRow = await db.prepare(`
    SELECT COUNT(*) AS total, SUM(CASE WHEN stock <= 5 THEN 1 ELSE 0 END) AS low_stock FROM products
  `).get() as Record<string, number>;

  const customerRow = await db.prepare(`SELECT COUNT(*) AS cnt FROM users WHERE role='CUSTOMER'`).get() as { cnt: number };
  const msgRow = await db.prepare(`SELECT COUNT(*) AS cnt FROM contact_messages WHERE status='NEW'`).get() as { cnt: number };

  const lowStock = await db.prepare(`SELECT id, name, sku, stock, price FROM products WHERE stock <= 10 ORDER BY stock ASC LIMIT 6`).all() as Array<Record<string, unknown>>;

  const recentOrders = (await getAllOrders()).slice(0, 8);

  const stats = [
    { label: "إجمالي الإيرادات", value: formatEGP(Number(revenueRow.revenue || 0)), Icon: Banknote, color: "bg-emerald-50 border-emerald-200", textColor: "text-emerald-700", href: "/admin/orders" },
    { label: "إجمالي الطلبات", value: String(revenueRow.total_orders || 0), Icon: ShoppingCart, color: "bg-blue-50 border-blue-200", textColor: "text-blue-700", href: "/admin/orders" },
    { label: "طلبات قيد الانتظار", value: String(revenueRow.pending || 0), Icon: Clock3, color: "bg-amber-50 border-amber-200", textColor: "text-amber-700", href: "/admin/orders?status=PENDING" },
    { label: "إجمالي المنتجات", value: String(productRow.total || 0), Icon: Package, color: "bg-emerald-50 border-orange-200", textColor: "text-orange-700", href: "/admin/products" },
    { label: "مخزون منخفض", value: String(productRow.low_stock || 0), Icon: AlertTriangle, color: "bg-red-50 border-red-200", textColor: "text-red-700", href: "/admin/products" },
    { label: "العملاء المسجلون", value: String(customerRow.cnt || 0), Icon: Users, color: "bg-indigo-50 border-indigo-200", textColor: "text-indigo-700", href: "/admin/customers" },
    { label: "طلبات تم تسليمها", value: String(revenueRow.delivered || 0), Icon: BadgeCheck, color: "bg-teal-50 border-teal-200", textColor: "text-teal-700", href: "/admin/orders?status=DELIVERED" },
    { label: "رسائل جديدة", value: String(msgRow.cnt || 0), Icon: Mail, color: "bg-pink-50 border-pink-200", textColor: "text-pink-700", href: "/admin/customers" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-black text-slate-900">لوحة المؤشرات</h1>
        <p className="text-slate-500 text-sm mt-1">نظرة عامة على أداء متجرك</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className={`${s.color} border rounded-2xl p-5 hover:shadow-md transition-all`}
          >
            <s.Icon size={25} strokeWidth={1.7} className="mb-2 text-slate-600" aria-hidden="true" />
            <div className={`text-2xl font-black ${s.textColor}`}>{s.value}</div>
            <div className="text-xs text-slate-600 mt-1 font-medium">{s.label}</div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent orders */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-black text-lg text-slate-900">أحدث الطلبات</h2>
            <Link href="/admin/orders" className="text-sm text-[#137c72] hover:underline font-semibold">
              عرض الكل
            </Link>
          </div>
          <div className="space-y-3">
            {recentOrders.map((order) => (
              <div key={order.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors">
                <div className="w-10 h-10 bg-[#137c72]/10 rounded-xl flex items-center justify-center font-bold text-[#137c72] text-sm shrink-0">
                  {order.order_number.slice(-3)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold text-slate-800 truncate">{order.customer_name}</div>
                  <div className="text-xs text-slate-500">
                    {new Date(order.created_at).toLocaleDateString("ar-EG")}
                  </div>
                </div>
                <div className="text-left">
                  <div className="text-sm font-bold text-[#137c72]">{formatEGP(order.total)}</div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${ORDER_STATUS_LABELS[order.status]?.color}`}>
                    {ORDER_STATUS_LABELS[order.status]?.label}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Low stock */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="flex items-center gap-2 font-black text-lg text-slate-900"><AlertTriangle size={18} aria-hidden="true" />مخزون منخفض</h2>
            <Link href="/admin/products" className="text-sm text-[#137c72] hover:underline font-semibold">
              إدارة المنتجات
            </Link>
          </div>
          {lowStock.length === 0 ? (
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-slate-400"><CheckCircle2 size={17} aria-hidden="true" />جميع المنتجات متوفرة بمخزون كافٍ</div>
          ) : (
            <div className="space-y-3">
              {lowStock.map((p) => (
                <div key={String(p.id)} className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm
                    ${Number(p.stock) === 0 ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"}`}>
                    {Number(p.stock)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold text-slate-800 truncate">{String(p.name)}</div>
                    <div className="text-xs text-slate-500">{String(p.sku)}</div>
                  </div>
                  <div className="text-sm font-bold text-slate-700">{formatEGP(Number(p.price))}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick actions */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <h2 className="font-black text-lg text-slate-900 mb-4">إجراءات سريعة</h2>
        <div className="flex flex-wrap gap-3">
          {[
            { href: "/admin/products", label: "+ إضافة منتج جديد", color: "bg-[#137c72] text-white" },
            { href: "/admin/categories", label: "+ إضافة تصنيف", color: "bg-blue-600 text-white" },
            { href: "/admin/banners", label: "+ إضافة بانر", color: "bg-purple-600 text-white" },
            { href: "/admin/orders?status=PENDING", label: "معالجة الطلبات المعلقة", color: "bg-amber-500 text-white" },
            { href: "/admin/settings", label: "إعدادات المتجر", color: "bg-slate-800 text-white" },
          ].map((a) => (
            <Link
              key={a.href}
              href={a.href}
              className={`${a.color} px-5 py-2.5 rounded-xl text-sm font-bold hover:opacity-90 transition-opacity`}
            >
              {a.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
