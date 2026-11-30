import { NextRequest, NextResponse } from "next/server";
import { calculateCouponDiscount, handleApiError } from "@/lib/api-utils";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const code = String(body.code || "");
    const subtotal = Number(body.subtotal || 0);
    const res = calculateCouponDiscount(code, subtotal);
    if (!res.valid) {
      return NextResponse.json(
        {
          valid: false,
          error:
            "كود الخصم غير صالح أو لم يستوفِ الحد الأدنى (جرب 2TECH10 أو WELCOME500 للطلبات فوق 10,000 ج.م)",
        },
        { status: 400 }
      );
    }
    return NextResponse.json(res);
  } catch (err) {
    return handleApiError(err);
  }
}
