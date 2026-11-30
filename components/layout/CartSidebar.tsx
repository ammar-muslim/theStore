"use client";
import Image from "next/image";
import Link from "next/link";
import { useApp } from "@/contexts/AppContext";
import { formatEGP } from "@/lib/utils";

export default function CartSidebar({ onClose }: { onClose: () => void }) {
  const { cart, removeFromCart, setQty, cartTotal, clearCart } = useApp();

  return (
    <div className="fixed inset-0 z-[200]">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="absolute top-0 left-0 h-full w-full max-w-md bg-white shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h2 className="text-lg font-black text-slate-900">
            🛒 سلة المشتريات
            {cart.length > 0 && (
              <span className="mr-2 text-sm font-semibold text-slate-500">
                ({cart.reduce((s, i) => s + i.quantity, 0)} منتجات)
              </span>
            )}
          </h2>
          <div className="flex items-center gap-3">
            {cart.length > 0 && (
              <button
                onClick={clearCart}
                className="text-xs text-red-500 hover:underline"
              >
                مسح الكل
              </button>
            )}
            <button
              onClick={onClose}
              className="text-2xl text-slate-500 hover:text-slate-700 leading-none"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto py-3">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-slate-400">
              <span className="text-6xl">🛒</span>
              <p className="font-semibold">السلة فارغة</p>
              <button
                onClick={onClose}
                className="text-[#f37021] hover:underline text-sm font-semibold"
              >
                تصفح المنتجات
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.productId}
                className="flex items-start gap-3 px-5 py-3 border-b border-slate-50 hover:bg-slate-50 transition-colors"
              >
                <div className="relative w-16 h-16 bg-slate-100 rounded-xl overflow-hidden shrink-0">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-contain p-1"
                    unoptimized
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800 line-clamp-2 leading-snug">
                    {item.name}
                  </p>
                  <div className="text-[#f37021] font-bold text-sm mt-1">
                    {formatEGP(item.price * item.quantity)}
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      onClick={() => setQty(item.productId, item.quantity - 1)}
                      className="w-7 h-7 rounded-lg bg-slate-200 hover:bg-slate-300 font-bold text-slate-700 flex items-center justify-center transition-colors"
                      disabled={item.quantity <= 1}
                    >
                      -
                    </button>
                    <span className="text-sm font-bold w-8 text-center">{item.quantity}</span>
                    <button
                      onClick={() => setQty(item.productId, item.quantity + 1)}
                      className="w-7 h-7 rounded-lg bg-slate-200 hover:bg-slate-300 font-bold text-slate-700 flex items-center justify-center transition-colors"
                      disabled={item.quantity >= item.stock}
                    >
                      +
                    </button>
                  </div>
                </div>
                <button
                  onClick={() => removeFromCart(item.productId)}
                  className="text-slate-400 hover:text-red-500 transition-colors mt-1 p-1"
                  aria-label="حذف"
                >
                  🗑
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="border-t border-slate-100 p-5 space-y-3 bg-white">
            <div className="flex items-center justify-between text-sm text-slate-600">
              <span>المجموع قبل الشحن:</span>
              <span className="font-bold text-base text-slate-900">{formatEGP(cartTotal)}</span>
            </div>
            <div className="text-xs text-emerald-600 font-medium">
              {cartTotal >= 5000
                ? "✓ شحن مجاني لطلبك"
                : `أضف ${formatEGP(5000 - cartTotal)} للحصول على شحن مجاني`}
            </div>
            <Link
              href="/checkout"
              onClick={onClose}
              className="block w-full bg-[#f37021] hover:bg-[#d45f10] text-white text-center py-3.5 rounded-xl font-black text-base transition-colors shadow-lg"
            >
              إتمام الطلب — {formatEGP(cartTotal)}
            </Link>
            <button
              onClick={onClose}
              className="block w-full border border-slate-200 text-slate-700 text-center py-2.5 rounded-xl text-sm hover:bg-slate-50 transition-colors"
            >
              متابعة التسوق
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
