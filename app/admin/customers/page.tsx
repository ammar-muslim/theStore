import { getDb } from "@/lib/db";
import { formatEGP } from "@/lib/utils";

interface CustomerRow {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  city: string | null;
  order_count: number;
  total_spent: number;
  created_at: string;
}

interface MessageRow {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  created_at: string;
}

export default function AdminCustomersPage() {
  const db = getDb();
  const customers = db.prepare(`
    SELECT u.id, u.name, u.email, u.phone, u.role, u.city, u.created_at,
      COUNT(o.id) AS order_count,
      COALESCE(SUM(CASE WHEN o.status != 'CANCELLED' THEN o.total ELSE 0 END), 0) AS total_spent
    FROM users u
    LEFT JOIN orders o ON o.user_id = u.id
    GROUP BY u.id
    ORDER BY u.created_at DESC
  `).all() as unknown as CustomerRow[];
  const messages = db.prepare(`
    SELECT id, name, email, subject, message, created_at
    FROM contact_messages
    ORDER BY created_at DESC
    LIMIT 30
  `).all() as unknown as MessageRow[];

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-2xl font-black text-slate-900">العملاء</h1>
        <p className="mt-1 text-sm text-slate-500">{customers.length} حسابًا مسجلًا</p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-right text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3">العميل</th>
                <th className="px-4 py-3">التواصل</th>
                <th className="px-4 py-3">المدينة</th>
                <th className="px-4 py-3">الطلبات</th>
                <th className="px-4 py-3">إجمالي المشتريات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customers.map((customer) => (
                <tr key={customer.id}>
                  <td className="px-4 py-3">
                    <div className="font-bold text-slate-800">{customer.name}</div>
                    <div className="text-xs text-slate-500">{customer.role === "ADMIN" ? "مدير" : "عميل"}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    <div dir="ltr" className="text-right">{customer.email}</div>
                    <div dir="ltr" className="text-right text-xs">{customer.phone || "—"}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{customer.city || "—"}</td>
                  <td className="px-4 py-3">{customer.order_count}</td>
                  <td className="px-4 py-3 font-semibold">{formatEGP(customer.total_spent)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {customers.length === 0 && <p className="p-8 text-center text-slate-500">لا يوجد عملاء مسجلون.</p>}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-black text-slate-900">رسائل التواصل</h2>
        <div className="mt-4 space-y-3">
          {messages.map((message) => (
            <article key={message.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap justify-between gap-2">
                <h3 className="font-bold text-slate-800">{message.subject}</h3>
                <time className="text-xs text-slate-500">{new Date(message.created_at).toLocaleDateString("ar-EG")}</time>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{message.message}</p>
              <p className="mt-3 text-xs text-slate-500">{message.name} · {message.email}</p>
            </article>
          ))}
          {messages.length === 0 && <p className="rounded-xl border border-slate-200 bg-white p-6 text-center text-slate-500">لا توجد رسائل جديدة.</p>}
        </div>
      </section>
    </div>
  );
}