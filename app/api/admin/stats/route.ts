import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { handleApiError } from "@/lib/api-utils";
import { getAllOrders } from "@/lib/store-queries";

export async function GET() {
  try {
    await requireAdmin();
    const db = await getDb();

    const revenueRow = await db
      .prepare(
        `SELECT
          COALESCE(SUM(CASE WHEN status != 'CANCELLED' THEN total ELSE 0 END), 0) AS total_revenue,
          COUNT(*) AS total_orders,
          SUM(CASE WHEN status = 'PENDING' THEN 1 ELSE 0 END) AS pending_orders,
          SUM(CASE WHEN status = 'DELIVERED' THEN 1 ELSE 0 END) AS delivered_orders
         FROM orders`
      )
      .get() as Record<string, number>;

    const productRow = await db
      .prepare(
        `SELECT
          COUNT(*) AS total_products,
          SUM(CASE WHEN stock <= 5 THEN 1 ELSE 0 END) AS low_stock_count
         FROM products`
      )
      .get() as Record<string, number>;

    const customerRow = await db
      .prepare(`SELECT COUNT(*) AS total_customers FROM users WHERE role = 'CUSTOMER'`)
      .get() as { total_customers: number };

    const lowStockProducts = await db
      .prepare(`SELECT id, name, sku, stock, price FROM products WHERE stock <= 10 ORDER BY stock ASC LIMIT 8`)
      .all();

    const messagesCount = await db
      .prepare(`SELECT COUNT(*) AS cnt FROM contact_messages WHERE status = 'NEW'`)
      .get() as { cnt: number };

    const recentOrders = (await getAllOrders()).slice(0, 6);

    return NextResponse.json({
      stats: {
        totalRevenue: Number(revenueRow.total_revenue || 0),
        totalOrders: Number(revenueRow.total_orders || 0),
        pendingOrders: Number(revenueRow.pending_orders || 0),
        deliveredOrders: Number(revenueRow.delivered_orders || 0),
        totalProducts: Number(productRow.total_products || 0),
        lowStockCount: Number(productRow.low_stock_count || 0),
        totalCustomers: Number(customerRow.total_customers || 0),
        newMessages: Number(messagesCount.cnt || 0),
      },
      lowStockProducts,
      recentOrders,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
