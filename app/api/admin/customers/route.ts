import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { handleApiError } from "@/lib/api-utils";

export async function GET() {
  try {
    await requireAdmin();
    const db = await getDb();
    const customers = await db
      .prepare(
        `SELECT u.id, u.name, u.email, u.phone, u.role, u.city, u.address, u.created_at,
          COUNT(o.id) AS order_count,
          COALESCE(SUM(CASE WHEN o.status != 'CANCELLED' THEN o.total ELSE 0 END), 0) AS total_spent
         FROM users u
         LEFT JOIN orders o ON o.user_id = u.id
         GROUP BY u.id
         ORDER BY u.created_at DESC`
      )
      .all();

    const messages = await db
      .prepare(`SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 30`)
      .all();

    return NextResponse.json({ customers, messages });
  } catch (err) {
    return handleApiError(err);
  }
}
