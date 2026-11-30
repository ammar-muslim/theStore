"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import ProductCard from "@/components/product/ProductCard";
import { useApp } from "@/contexts/AppContext";
import { formatEGP, getDiscountPercent } from "@/lib/utils";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import type { Product, Review } from "@/lib/types";

interface Props {
  product: Product;
  reviews: Review[];
  related: Product[];
}

export default function ProductPageClient({ product, reviews: initialReviews, related }: Props) {
  const { addToCart, wishlist, toggleWishlist, user, showToast } = useApp();
  const [qty, setQty] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [reviews, setReviews] = useState(initialReviews);
  const [reviewForm, setReviewForm] = useState({ author_name: user?.name || "", rating: 5, comment: "" });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);

  const inWishlist = wishlist.includes(product.id);
  const discount = getDiscountPercent(product.price, product.old_price);
  const isOutOfStock = product.stock === 0;
  const images = product.images?.length > 0 ? product.images : ["/images/products/laptop-business.svg"];
  const buyNowMessage = [
    "السلام عليكم، أرغب في شراء المنتج التالي والدفع عند الاستلام:",
    `المنتج: ${product.name}`,
    `رقم المنتج: ${product.sku}`,
    `الكمية: ${qty}`,
    `سعر القطعة: ${formatEGP(product.price)}`,
    `الإجمالي: ${formatEGP(product.price * qty)}`,
  ].join("\n");

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      oldPrice: product.old_price,
      image: images[0],
      stock: product.stock,
      brand: product.brand,
      sku: product.sku,
      quantity: qty,
    });
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/products/${product.slug}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reviewForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setReviews(data.reviews);
      setReviewForm({ author_name: user?.name || "", rating: 5, comment: "" });
      setShowReviewForm(false);
      showToast("تم إضافة تقييمك بنجاح", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "حدث خطأ", "error");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 py-6">
      {/* Breadcrumb */}
      <nav className="text-sm text-slate-500 mb-6 flex items-center gap-2 flex-wrap">
        <Link href="/" className="hover:text-[#f37021]">الرئيسية</Link>
        <span>›</span>
        {product.category_slug && (
          <>
            <Link href={`/category/${product.category_slug}`} className="hover:text-[#f37021]">
              {product.category_name}
            </Link>
            <span>›</span>
          </>
        )}
        <span className="text-slate-800 line-clamp-1">{product.name}</span>
      </nav>

      {/* Main product section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mb-10">
        {/* Images */}
        <div>
          <div className="relative bg-slate-50 rounded-2xl h-72 sm:h-96 overflow-hidden mb-4">
            <Image
              src={images[activeImage]}
              alt={product.name}
              fill
              className="object-contain p-6"
              unoptimized
              priority
            />
            {discount > 0 && (
              <div className="absolute top-4 right-4 bg-red-500 text-white text-sm font-bold px-3 py-1 rounded-full">
                -{discount}%
              </div>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 justify-center">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`relative w-16 h-16 rounded-xl border-2 overflow-hidden transition-all
                    ${i === activeImage ? "border-[#f37021] shadow-md" : "border-slate-200 opacity-60 hover:opacity-100"}`}
                >
                  <Image src={img} alt="" fill className="object-contain p-1" unoptimized />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col gap-4">
          <div>
            <div className="text-sm font-bold text-[#f37021] uppercase tracking-wider mb-1">
              {product.brand}
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
              {product.name}
            </h1>
            <div className="flex items-center gap-3 mt-2">
              <div className="stars">
                {"★".repeat(Math.round(product.rating))}
                {"☆".repeat(5 - Math.round(product.rating))}
              </div>
              <span className="text-sm text-slate-500">({product.review_count} تقييم)</span>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${product.stock > 0 ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                {product.stock > 0 ? `متوفر (${product.stock} قطعة)` : "نفد المخزون"}
              </span>
            </div>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-black text-[#f37021]">{formatEGP(product.price)}</span>
            {product.old_price && product.old_price > product.price && (
              <>
                <span className="text-lg text-slate-400 line-through">{formatEGP(product.old_price)}</span>
                <span className="text-sm font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-lg">
                  وفر {formatEGP(product.old_price - product.price)}
                </span>
              </>
            )}
          </div>

          <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 text-sm">
            <span className="font-bold text-emerald-800">💵 الدفع عند الاستلام</span>
            <span className="text-emerald-700"> — أرسل طلبك عبر واتساب وادفع عند استلامه.</span>
          </div>

          {/* Short description */}
          {product.short_description && (
            <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 rounded-xl px-4 py-3">
              {product.short_description}
            </p>
          )}

          {/* Quantity + actions */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-4">
              <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-10 h-10 font-bold text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  -
                </button>
                <span className="w-12 text-center font-bold">{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                  disabled={qty >= product.stock}
                  className="w-10 h-10 font-bold text-slate-700 hover:bg-slate-100 transition-colors disabled:opacity-30"
                >
                  +
                </button>
              </div>
              <button
                onClick={() => toggleWishlist(product.id)}
                className={`w-10 h-10 rounded-xl border-2 flex items-center justify-center transition-all
                  ${inWishlist ? "border-red-400 bg-red-50 text-red-500" : "border-slate-200 text-slate-400 hover:border-red-300"}`}
                aria-label="إضافة للمفضلة"
              >
                {inWishlist ? "♥" : "♡"}
              </button>
            </div>
            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className={`w-full py-4 rounded-xl font-black text-lg transition-all shadow-lg
                ${isOutOfStock
                  ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                  : "bg-[#f37021] hover:bg-[#d45f10] text-white hover:shadow-xl active:scale-[0.98]"}`}
            >
              {isOutOfStock ? "نفد المخزون" : "🛒 أضف للسلة"}
            </button>
            <a
              href={buildWhatsAppLink(buyNowMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className={`w-full py-4 rounded-xl font-black text-lg text-center transition-all border-2
                ${isOutOfStock
                  ? "opacity-0 pointer-events-none"
                  : "border-[#f37021] text-[#f37021] hover:bg-[#f37021] hover:text-white"}`}
            >
              اشتري الآن عبر واتساب
            </a>
          </div>

          {/* Trust badges */}
          <div className="grid grid-cols-3 gap-2 pt-2">
            {[
              ["🛡️", "ضمان الوكيل", `${product.warranty_months} شهر`],
              ["🔄", "استرجاع", "خلال 14 يومًا"],
              ["🚀", "توصيل", "2-5 أيام"],
            ].map(([icon, label, val]) => (
              <div key={label as string} className="flex flex-col items-center bg-slate-50 rounded-xl p-3 text-center">
                <span className="text-xl">{icon}</span>
                <span className="text-xs font-bold text-slate-800 mt-1">{label as string}</span>
                <span className="text-xs text-slate-500">{val as string}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs: Description / Specs */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 mb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Description */}
          <div>
            <h2 className="text-lg font-black text-slate-900 mb-4 flex items-center gap-2">
              📄 وصف المنتج
            </h2>
            <div className="text-sm text-slate-600 leading-loose whitespace-pre-line">
              {product.description}
            </div>
          </div>

          {/* Specs */}
          {Object.keys(product.specs).length > 0 && (
            <div>
              <h2 className="text-lg font-black text-slate-900 mb-4 flex items-center gap-2">
                ⚙️ المواصفات التقنية
              </h2>
              <div className="space-y-2">
                {Object.entries(product.specs).map(([key, val]) => (
                  <div key={key} className="flex gap-3 text-sm border-b border-slate-50 pb-2">
                    <span className="font-bold text-slate-700 w-36 shrink-0">{key}:</span>
                    <span className="text-slate-600">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Reviews */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 mb-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-black text-slate-900">
            💬 آراء العملاء ({reviews.length})
          </h2>
          <button
            onClick={() => setShowReviewForm(!showReviewForm)}
            className="text-sm font-semibold text-[#f37021] border border-[#f37021] px-4 py-2 rounded-xl hover:bg-[#f37021] hover:text-white transition-all"
          >
            {showReviewForm ? "إخفاء النموذج" : "+ أضف تقييمك"}
          </button>
        </div>

        {showReviewForm && (
          <form onSubmit={handleReviewSubmit} className="mb-8 bg-slate-50 rounded-2xl p-5 space-y-4">
            <h3 className="font-bold text-slate-800">شارك تجربتك مع هذا المنتج</h3>
            <input
              type="text"
              placeholder="اسمك"
              value={reviewForm.author_name}
              onChange={(e) => setReviewForm((f) => ({ ...f, author_name: e.target.value }))}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-[#f37021] text-sm"
              required
            />
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-slate-700">التقييم:</span>
              {[5, 4, 3, 2, 1].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setReviewForm((f) => ({ ...f, rating: r }))}
                  className={`text-2xl transition-transform hover:scale-125 ${r <= reviewForm.rating ? "text-amber-400" : "text-slate-300"}`}
                >
                  ★
                </button>
              ))}
            </div>
            <textarea
              placeholder="اكتب تقييمك هنا..."
              value={reviewForm.comment}
              onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-[#f37021] text-sm resize-none h-28"
              required
            />
            <button
              type="submit"
              disabled={submittingReview}
              className="bg-[#f37021] text-white px-6 py-2.5 rounded-xl font-bold hover:bg-[#d45f10] transition-colors disabled:opacity-60"
            >
              {submittingReview ? "جاري الإرسال..." : "نشر التقييم"}
            </button>
          </form>
        )}

        {reviews.length === 0 ? (
          <div className="text-center py-10 text-slate-400">
            <div className="text-4xl mb-2">💬</div>
            <p>لا توجد تقييمات حتى الآن. كن أول من يقيّم هذا المنتج!</p>
          </div>
        ) : (
          <div className="space-y-5">
            {reviews.map((r) => (
              <div key={r.id} className="border-b border-slate-50 pb-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-bold text-slate-800">{r.author_name}</span>
                    <div className="stars text-sm mt-0.5">
                      {"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}
                    </div>
                  </div>
                  <span className="text-xs text-slate-400 shrink-0">
                    {new Date(r.created_at).toLocaleDateString("ar-EG")}
                  </span>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed mt-2">{r.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div>
          <h2 className="text-xl font-black text-slate-900 mb-6">منتجات ذات صلة</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
