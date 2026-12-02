import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getStoreSettings } from "@/lib/store-queries";
import { handleApiError } from "@/lib/api-utils";

export async function GET() {
  try {
    await requireAdmin();
    return NextResponse.json({ settings: await getStoreSettings() });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(req: NextRequest) {
  if (process.env.NEXT_PUBLIC_DEMO_MODE === "true") {
    return NextResponse.json({ error: "لوحة الإدارة للقراءة فقط في نسخة العرض التجريبية" }, { status: 403 });
  }
  try {
    await requireAdmin();
    const body = await req.json();
    const db = await getDb();
    const upsert = db.prepare(
      `INSERT INTO store_settings (key, value) VALUES (?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`
    );

    const pairs: Array<[string, string]> = [
      ["store_name", String(body.store_name || "مدار للإلكترونيات | MADAR ELECTRONICS")],
      ["store_tagline", String(body.store_tagline || "")],
      ["hotline", String(body.hotline || "")],
      ["support_email", String(body.support_email || "")],
      ["shipping_fee", String(Math.max(0, Number(body.shipping_fee ?? 95)))],
      [
        "free_shipping_threshold",
        String(Math.max(0, Number(body.free_shipping_threshold ?? 5000))),
      ],
      ["payment_mode", body.payment_mode === "LIVE" ? "LIVE" : "MOCK_SAFE"],
      ["enable_cod", body.enable_cod ? "true" : "false"],
      ["enable_card", body.enable_card ? "true" : "false"],
      ["enable_valu", body.enable_valu ? "true" : "false"],
      ["enable_bank_installment", body.enable_bank_installment ? "true" : "false"],
      ["enable_home_delivery", body.enable_home_delivery ? "true" : "false"],
      ["enable_store_pickup", body.enable_store_pickup ? "true" : "false"],
      ["announcement_text", String(body.announcement_text || "")],
      [
        "branches",
        JSON.stringify(
          Array.isArray(body.branches)
            ? body.branches.map((b: unknown) => String(b).trim()).filter(Boolean)
            : []
        ),
      ],
    ];

    for (const [k, v] of pairs) {
      await upsert.run(k, v);
    }

    return NextResponse.json({ settings: await getStoreSettings() });
  } catch (err) {
    return handleApiError(err);
  }
}
