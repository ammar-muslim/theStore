import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getStoreSettings, getUserOrders } from "@/lib/store-queries";
import { calculateCouponDiscount, handleApiError } from "@/lib/api-utils";
import { safeJsonParse } from "@/lib/utils";
import type { PaymentMethod, ShippingMethod } from "@/lib/types";

export async function GET() {
  try {
    const user = await requireUser();
    const orders = getUserOrders(user.id);
    return NextResponse.json({ orders });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const body = await req.json();

    const customerName = String(body.customer_name || "").trim();
    const customerEmail = String(body.customer_email || "").trim().toLowerCase();
    const customerPhone = String(body.customer_phone || "").trim();
    const governorate = String(body.governorate || "").trim();
    const city = String(body.city || "").trim();
    const address = String(body.address || "").trim();
    const notes = body.notes ? String(body.notes).trim() : null;
    const shippingMethod = String(body.shipping_method || "HOME_DELIVERY") as ShippingMethod;
    const pickupBranch = body.pickup_branch ? String(body.pickup_branch).trim() : null;
    const paymentMethod = String(body.payment_method || "COD") as PaymentMethod;
    const couponCode = body.coupon_code ? String(body.coupon_code).trim() : null;
    const itemsInput = Array.isArray(body.items) ? body.items : [];

    if (!customerName || customerName.length < 2) {
      return NextResponse.json({ error: "يرجى إدخال الاسم الكامل" }, { status: 400 });
    }
    if (!customerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
      return NextResponse.json({ error: "يرجى إدخال بريد إلكتروني صحيح" }, { status: 400 });
    }
    if (!customerPhone || !/^01[0-2,5][0-9]{8}$/.test(customerPhone)) {
      return NextResponse.json(
        { error: "يرجى إدخال رقم موبايل مصري صحيح (مثال: 01012345678)" },
        { status: 400 }
      );
    }
    if (!["HOME_DELIVERY", "STORE_PICKUP"].includes(shippingMethod)) {
      return NextResponse.json({ error: "طريقة الشحن غير صالحة" }, { status: 400 });
    }
    if (shippingMethod === "HOME_DELIVERY" && (!governorate || !city || !address)) {
      return NextResponse.json({ error: "يرجى إكمال بيانات العنوان والمحافظة" }, { status: 400 });
    }
    if (shippingMethod === "STORE_PICKUP" && !pickupBranch) {
      return NextResponse.json({ error: "يرجى اختيار الفرع للاستلام" }, { status: 400 });
    }
    if (paymentMethod !== "COD") {
      return NextResponse.json(
        { error: "طريقة الدفع المتاحة هي الدفع عند الاستلام فقط" },
        { status: 400 }
      );
    }
    if (itemsInput.length === 0) {
      return NextResponse.json({ error: "سلة المشتريات فارغة" }, { status: 400 });
    }

    const db = getDb();
    const settings = getStoreSettings();

    db.exec("BEGIN IMMEDIATE");
    try {
      let subtotal = 0;
      const verifiedItems: Array<{
        productId: number;
        name: string;
        sku: string;
        image: string | null;
        unitPrice: number;
        quantity: number;
        lineTotal: number;
      }> = [];

      for (const rawItem of itemsInput) {
        const productId = Number(rawItem.productId);
        const quantity = Number(rawItem.quantity);
        if (!Number.isInteger(productId) || !Number.isInteger(quantity) || quantity < 1) {
          throw new Error("VALIDATION:بيانات المنتجات في السلة غير صالحة");
        }

        const prod = db
          .prepare(
            `SELECT id, name, sku, price, stock, images_json, is_active FROM products WHERE id = ?`
          )
          .get(productId) as Record<string, unknown> | undefined;

        if (!prod || !prod.is_active) {
          throw new Error("VALIDATION:أحد المنتجات لم يعد متاحًا في المتجر");
        }
        const stock = Number(prod.stock);
        if (stock < quantity) {
          throw new Error(`VALIDATION:الكمية المطلوبة من "${prod.name}" غير متوفرة حاليًا (المتاح: ${stock})`);
        }

        const unitPrice = Number(prod.price);
        const lineTotal = unitPrice * quantity;
        subtotal += lineTotal;

        const images = safeJsonParse<string[]>(prod.images_json as string, []);
        verifiedItems.push({
          productId,
          name: String(prod.name),
          sku: String(prod.sku),
          image: images[0] || null,
          unitPrice,
          quantity,
          lineTotal,
        });

        db.prepare(`UPDATE products SET stock = stock - ? WHERE id = ?`).run(
          quantity,
          productId
        );
      }

      const coupon = calculateCouponDiscount(couponCode, subtotal);
      const shippingFee =
        shippingMethod === "STORE_PICKUP" || subtotal >= settings.free_shipping_threshold
          ? 0
          : settings.shipping_fee;
      const total = Math.max(0, subtotal - coupon.discount + shippingFee);

      const paymentStatus = paymentMethod === "COD" ? "PENDING" : "PAID";
      const orderStatus = paymentMethod === "COD" ? "PENDING" : "CONFIRMED";

      const orderNumber = `2T-${new Date().getFullYear()}-${Math.floor(
        1000 + Math.random() * 9000
      )}`;

      const orderRes = db
        .prepare(
          `INSERT INTO orders (
            order_number, user_id, customer_name, customer_email, customer_phone,
            governorate, city, address, notes, shipping_method, pickup_branch,
            payment_method, payment_status, status, subtotal, shipping_fee,
            discount_amount, total, coupon_code
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          orderNumber,
          user?.id ?? null,
          customerName,
          customerEmail,
          customerPhone,
          governorate || "القاهرة",
          city || "الفرع",
          address || pickupBranch || "استلام من الفرع",
          notes,
          shippingMethod,
          pickupBranch,
          paymentMethod,
          paymentStatus,
          orderStatus,
          subtotal,
          shippingFee,
          coupon.discount,
          total,
          coupon.normalizedCode
        );

      const orderId = Number(orderRes.lastInsertRowid);
      const insertItem = db.prepare(
        `INSERT INTO order_items (
          order_id, product_id, product_name, product_sku, product_image,
          unit_price, quantity, line_total
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      );

      for (const item of verifiedItems) {
        insertItem.run(
          orderId,
          item.productId,
          item.name,
          item.sku,
          item.image,
          item.unitPrice,
          item.quantity,
          item.lineTotal
        );
      }

      db.exec("COMMIT");

      return NextResponse.json(
        {
          order: {
            id: orderId,
            order_number: orderNumber,
            status: orderStatus,
            payment_status: paymentStatus,
            subtotal,
            shipping_fee: shippingFee,
            discount_amount: coupon.discount,
            total,
          },
        },
        { status: 201 }
      );
    } catch (innerErr) {
      db.exec("ROLLBACK");
      if (innerErr instanceof Error && innerErr.message.startsWith("VALIDATION:")) {
        return NextResponse.json(
          { error: innerErr.message.replace("VALIDATION:", "") },
          { status: 400 }
        );
      }
      throw innerErr;
    }
  } catch (err) {
    return handleApiError(err);
  }
}
