import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { handleApiError } from "@/lib/api-utils";

const VALID_ORDER_STATUSES = new Set([
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
]);
const VALID_PAYMENT_STATUSES = new Set(["PENDING", "PAID", "FAILED", "REFUNDED"]);

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (process.env.NEXT_PUBLIC_DEMO_MODE === "true") {
    return NextResponse.json({ error: "لوحة الإدارة للقراءة فقط في نسخة العرض التجريبية" }, { status: 403 });
  }
  try {
    await requireAdmin();
    const { id } = await context.params;
    const orderId = Number(id);
    const body = await req.json();

    const db = await getDb();
    const existing = await db.prepare(`SELECT * FROM orders WHERE id = ?`).get(orderId);
    if (!existing) {
      return NextResponse.json({ error: "الطلب غير موجود" }, { status: 404 });
    }

    const status = body.status ? String(body.status) : String(existing.status);
    const paymentStatus = body.payment_status
      ? String(body.payment_status)
      : String(existing.payment_status);

    if (!VALID_ORDER_STATUSES.has(status) || !VALID_PAYMENT_STATUSES.has(paymentStatus)) {
      return NextResponse.json({ error: "حالة الطلب أو الدفع غير صالحة" }, { status: 400 });
    }

    await db.prepare(
      `UPDATE orders SET status = ?, payment_status = ?, updated_at = datetime('now') WHERE id = ?`
    ).run(status, paymentStatus, orderId);

    return NextResponse.json({ ok: true, status, payment_status: paymentStatus });
  } catch (err) {
    return handleApiError(err);
  }
}
