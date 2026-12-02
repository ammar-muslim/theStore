import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { handleApiError } from "@/lib/api-utils";

export async function GET() {
  try {
    const user = await getCurrentUser();
    return NextResponse.json({ user });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    if (process.env.NEXT_PUBLIC_DEMO_MODE === "true") {
      return NextResponse.json({ error: "تعديل بيانات الحساب غير متاح في نسخة العرض التجريبية" }, { status: 403 });
    }
    const user = await requireUser();
    const body = await req.json();
    const name = String(body.name || user.name).trim();
    const phone = body.phone !== undefined ? String(body.phone || "").trim() : user.phone;
    const city = body.city !== undefined ? String(body.city || "").trim() : user.city;
    const address = body.address !== undefined ? String(body.address || "").trim() : user.address;

    if (!name || name.length < 2) {
      return NextResponse.json({ error: "الاسم مطلوب" }, { status: 400 });
    }

    const db = await getDb();
    await db.prepare(
      `UPDATE users SET name = ?, phone = ?, city = ?, address = ? WHERE id = ?`
    ).run(name, phone || null, city || null, address || null, user.id);

    const updated = await getCurrentUser();
    return NextResponse.json({ user: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
