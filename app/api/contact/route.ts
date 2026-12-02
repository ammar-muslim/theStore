import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { handleApiError } from "@/lib/api-utils";

export async function POST(req: NextRequest) {
  try {
    if (process.env.NEXT_PUBLIC_DEMO_MODE === "true") {
      return NextResponse.json({ error: "نموذج التواصل غير مفعّل في نسخة العرض التجريبية" }, { status: 403 });
    }
    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const phone = String(body.phone || "").trim();
    const subject = String(body.subject || "").trim();
    const message = String(body.message || "").trim();

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: "يرجى ملء جميع الحقول المطلوبة" },
        { status: 400 }
      );
    }

    const db = await getDb();
    await db.prepare(
      `INSERT INTO contact_messages (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)`
    ).run(name, email, phone || null, subject, message);

    return NextResponse.json({ ok: true, message: "تم استلام رسالتك بنجاح وسيتواصل معك فريقنا قريبًا" }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
