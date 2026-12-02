"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Banknote, FileText, Heart, MessageCircle, Minus, Plus, RotateCcw, Settings, ShieldCheck, ShoppingCart, Star, Truck } from "lucide-react";
import ProductCard from "@/components/product/ProductCard";
import { useApp } from "@/contexts/AppContext";
import { formatEGP, getDiscountPercent } from "@/lib/utils";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import type { Product, Review } from "@/lib/types";

const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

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
  const whatsAppUrl = DEMO_MODE ? null : buildWhatsAppLink(buyNowMessage);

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
        <Link href="/" className="hover:text-[#137c72]">الرئيسية</Link>
        <span>›</span>
        {product.category_slug && (
          <>
            <Link href={`/category/${product.category_slug}`} className="hover:text-[#137c72]">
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
                    ${i === activeImage ? "border-[#137c72] shadow-md" : "border-slate-200 opacity-60 hover:opacity-100"}`}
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
            <div className="text-sm font-bold text-[#137c72] uppercase tracking-wider mb-1">
              {product.brand}
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
              {product.name}
            </h1>
            <div className="flex items-center gap-3 mt-2">
              <div className="inline-flex items-center gap-0.5" aria-label={`التقييم ${product.rating} من 5`}>
                {Array.from({ length: 5 }, (_, index) => <Star key={index} size={14} strokeWidth={1.5} className={index < Math.round(product.rating) ? "fill-amber-400 text-amber-400" : "text-slate-300"} aria-hidden="true" />)}
              </div>
              <span className="text-sm text-slate-500">{product.review_count > 0 ? `(${product.review_count} تقييم)` : "لا توجد تقييمات بعد"}</span>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${product.stock > 0 ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                {product.stock > 0 ? `متوفر (${product.stock} قطعة)` : "نفد المخزون"}
              </span>
            </div>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-black text-[#137c72]">{formatEGP(product.price)}</span>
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
            <span className="inline-flex items-center gap-1.5 font-bold text-emerald-800">
              <Banknote size={16} aria-hidden="true" />{DEMO_MODE ? "تجربة الطلب" : "الدفع عند الاستلام"}
            </span>
            <span className="text-emerald-700">
              {DEMO_MODE ? " — أضف المنتج للسلة وجرب إتمام الطلب دون دفع أو إرسال بيانات." : " — أرسل طلبك عبر واتساب وادفع عند استلامه."}
            </span>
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
                  aria-label="تقليل الكمية"
                >
                  <Minus size={16} className="mx-auto" aria-hidden="true" />
                </button>
                <span className="w-12 text-center font-bold">{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                  disabled={qty >= product.stock}
                  className="w-10 h-10 font-bold text-slate-700 hover:bg-slate-100 transition-colors disabled:opacity-30"
                  aria-label="زيادة الكمية"
                >
                  <Plus size={16} className="mx-auto" aria-hidden="true" />
                </button>
              </div>
              <button
                onClick={() => toggleWishlist(product.id)}
                className={`w-10 h-10 rounded-xl border-2 flex items-center justify-center transition-all
                  ${inWishlist ? "border-red-400 bg-red-50 text-red-500" : "border-slate-200 text-slate-400 hover:border-red-300"}`}
                aria-label="إضافة للمفضلة"
              >
                <Heart size={18} strokeWidth={1.8} className={inWishlist ? "fill-red-500 text-red-500" : ""} aria-hidden="true" />
              </button>
            </div>
            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className={`w-full py-4 rounded-xl font-black text-lg transition-all shadow-lg
                ${isOutOfStock
                  ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                  : "bg-[#137c72] hover:bg-[#0b5e58] text-white hover:shadow-xl active:scale-[0.98]"}`}
            >
              {isOutOfStock ? "نفد المخزون" : <span className="inline-flex items-center justify-center gap-2"><ShoppingCart size={18} aria-hidden="true" />أضف للسلة</span>}
            </button>
            {whatsAppUrl && (
              <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`w-full py-4 rounded-xl font-black text-lg text-center transition-all border-2
                ${isOutOfStock
                  ? "opacity-0 pointer-events-none"
                  : "border-[#137c72] text-[#137c72] hover:bg-[#137c72] hover:text-white"}`}
            >
              <span className="inline-flex items-center justify-center gap-2"><MessageCircle size={17} aria-hidden="true" />اشتري الآن عبر واتساب</span>
              </a>
            )}
          </div>

          {/* Trust badges */}
          <div className="grid grid-cols-3 gap-2 pt-2">
            {[
              { Icon: ShieldCheck, label: "الضمان", value: product.warranty_months ? `${product.warranty_months} شهر` : "راجع تفاصيل المنتج" },
              { Icon: RotateCcw, label: "الاسترجاع", value: "راجع الشروط قبل الطلب" },
              { Icon: Truck, label: "التوصيل", value: "التفاصيل في إتمام الطلب" },
            ].map(({ Icon, label, value }) => (
              <div key={label} className="flex flex-col items-center bg-slate-50 rounded-xl p-3 text-center">
                <Icon size={20} strokeWidth={1.7} className="text-[#137c72]" aria-hidden="true" />
                <span className="text-xs font-bold text-slate-800 mt-1">{label}</span>
                <span className="text-xs text-slate-500">{value}</span>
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
              <FileText size={17} aria-hidden="true" /> وصف المنتج
            </h2>
            <div className="text-sm text-slate-600 leading-loose whitespace-pre-line">
              {product.description}
            </div>
          </div>

          {/* Specs */}
          {Object.keys(product.specs).length > 0 && (
            <div>
              <h2 className="text-lg font-black text-slate-900 mb-4 flex items-center gap-2">
                <Settings size={17} aria-hidden="true" /> المواصفات التقنية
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
            <span className="inline-flex items-center gap-2"><MessageCircle size={18} aria-hidden="true" />آراء العملاء ({reviews.length})</span>
          </h2>
          {!DEMO_MODE && (
            <button
              onClick={() => setShowReviewForm(!showReviewForm)}
              className="text-sm font-semibold text-[#137c72] border border-[#137c72] px-4 py-2 rounded-xl hover:bg-[#137c72] hover:text-white transition-all"
            >
              {showReviewForm ? "إخفاء النموذج" : "+ أضف تقييمك"}
            </button>
          )}
        </div>

        {DEMO_MODE && <p className="mb-5 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-500">التقييمات المعروضة بيانات تجريبية للمعاينة فقط.</p>}

        {!DEMO_MODE && showReviewForm && (
          <form onSubmit={handleReviewSubmit} className="mb-8 bg-slate-50 rounded-2xl p-5 space-y-4">
            <h3 className="font-bold text-slate-800">شارك تجربتك مع هذا المنتج</h3>
            <input
              type="text"
              placeholder="اسمك"
              value={reviewForm.author_name}
              onChange={(e) => setReviewForm((f) => ({ ...f, author_name: e.target.value }))}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-[#137c72] text-sm"
              required
            />
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-slate-700">التقييم:</span>
              {[5, 4, 3, 2, 1].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setReviewForm((f) => ({ ...f, rating: r }))}
                  className={`transition-transform hover:scale-110 ${r <= reviewForm.rating ? "text-amber-400" : "text-slate-300"}`}
                  aria-label={`${r} من 5`}
                >
                  <Star size={22} strokeWidth={1.6} className={r <= reviewForm.rating ? "fill-amber-400" : ""} aria-hidden="true" />
                </button>
              ))}
            </div>
            <textarea
              placeholder="اكتب تقييمك هنا..."
              value={reviewForm.comment}
              onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-[#137c72] text-sm resize-none h-28"
              required
            />
            <button
              type="submit"
              disabled={submittingReview}
              className="bg-[#137c72] text-white px-6 py-2.5 rounded-xl font-bold hover:bg-[#0b5e58] transition-colors disabled:opacity-60"
            >
              {submittingReview ? "جاري الإرسال..." : "نشر التقييم"}
            </button>
          </form>
        )}

        {reviews.length === 0 ? (
          <div className="text-center py-10 text-slate-400">
              <MessageCircle size={30} strokeWidth={1.5} className="mx-auto mb-2" aria-hidden="true" />
            <p>لا توجد تقييمات حتى الآن. كن أول من يقيّم هذا المنتج!</p>
          </div>
        ) : (
          <div className="space-y-5">
            {reviews.map((r) => (
              <div key={r.id} className="border-b border-slate-50 pb-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-bold text-slate-800">{r.author_name}</span>
                    <div className="mt-0.5 inline-flex items-center gap-0.5" aria-label={`التقييم ${r.rating} من 5`}>
                      {Array.from({ length: 5 }, (_, index) => <Star key={index} size={13} strokeWidth={1.5} className={index < r.rating ? "fill-amber-400 text-amber-400" : "text-slate-300"} aria-hidden="true" />)}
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
