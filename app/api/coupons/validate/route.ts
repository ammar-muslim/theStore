import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { valid: false, error: "القسائم غير مفعّلة لهذا المتجر حاليًا" },
    { status: 410 }
  );
}
