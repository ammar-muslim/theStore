"use client";
import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingCart, Star } from "lucide-react";
import { formatEGP, getDiscountPercent } from "@/lib/utils";
import type { Product } from "@/lib/types";
import { useApp } from "@/contexts/AppContext";

interface Props {
  product: Product;
  compact?: boolean;
}

export default function ProductCard({ product, compact }: Props) {
  const { addToCart, wishlist, toggleWishlist } = useApp();
  const discount = getDiscountPercent(product.price, product.old_price);
  const inWishlist = wishlist.includes(product.id);
  const isOutOfStock = product.stock === 0;

  const image = product.images?.[0] || "/images/products/laptop-business.svg";

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isOutOfStock) return;
    addToCart({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      oldPrice: product.old_price,
      image,
      stock: product.stock,
      brand: product.brand,
      sku: product.sku,
      quantity: 1,
    });
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    toggleWishlist(product.id);
  };

  return (
    <Link
      href={`/product/${product.slug}`}
      className="group relative bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 flex flex-col overflow-hidden"
      aria-label={product.name}
    >
      {/* Badges row */}
      <div className="absolute top-3 right-3 z-10 flex flex-col gap-1">
        {discount > 0 && (
          <span className="bg-red-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-full shadow">
            -{discount}%
          </span>
        )}
        {product.is_new && (
          <span className="bg-emerald-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-full shadow">
            جديد
          </span>
        )}
        {product.is_deal && !discount && (
          <span className="bg-[#137c72] text-white text-[11px] font-bold px-2 py-0.5 rounded-full shadow">
            عرض
          </span>
        )}
        {isOutOfStock && (
          <span className="bg-slate-400 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
            نفد المخزون
          </span>
        )}
      </div>

      {/* Wishlist */}
      <button
        onClick={handleWishlist}
        className="absolute top-3 left-3 z-10 w-8 h-8 rounded-full bg-white/90 backdrop-blur flex items-center justify-center shadow hover:scale-110 transition-transform"
        aria-label={inWishlist ? "إزالة من المفضلة" : "إضافة للمفضلة"}
      >
        <Heart size={17} strokeWidth={1.8} className={inWishlist ? "fill-red-500 text-red-500" : "text-slate-400"} aria-hidden="true" />
      </button>

      {/* Image */}
      <div className={`relative bg-slate-50 ${compact ? "h-40" : "h-52"} flex items-center justify-center p-4 overflow-hidden`}>
        <Image
          src={image}
          alt={product.name}
          fill
          className="object-contain p-3 group-hover:scale-105 transition-transform duration-300"
          sizes="(max-width: 640px) 50vw, 25vw"
          unoptimized
        />
      </div>

      {/* Info */}
      <div className="flex flex-col flex-1 p-4 gap-2">
        <div className="text-[11px] text-[#137c72] font-semibold uppercase tracking-wider">
          {product.brand}
        </div>
        <h3 className={`text-sm font-semibold text-slate-800 leading-snug ${compact ? "line-clamp-2" : "line-clamp-3"}`}>
          {product.name}
        </h3>

        {/* Stars */}
        {product.review_count > 0 ? <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <span className="stars inline-flex items-center gap-0.5" aria-label={`التقييم ${product.rating} من 5`}>
            {Array.from({ length: 5 }, (_, index) => (
              <Star key={index} size={12} strokeWidth={1.5} className={index < Math.round(product.rating) ? "fill-amber-400 text-amber-400" : "text-slate-300"} aria-hidden="true" />
            ))}
          </span>
          <span>({product.review_count})</span>
        </div> : <span className="text-xs text-slate-400">لا توجد تقييمات بعد</span>}

        {/* Prices */}
        <div className="flex items-baseline gap-2 mt-auto pt-2">
          <span className="price-new">{formatEGP(product.price)}</span>
          {product.old_price && product.old_price > product.price && (
            <span className="price-old">{formatEGP(product.old_price)}</span>
          )}
        </div>

        {/* Installment hint */}
        {product.price >= 5000 && (
          <div className="text-[11px] text-slate-500">
            أو {formatEGP(Math.ceil(product.price / 24))} × 24 شهرًا
          </div>
        )}

        {/* CTA */}
        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          style={isOutOfStock ? undefined : { backgroundColor: "#137c72", color: "#ffffff" }}
          className={`mt-2 w-full py-2 rounded-xl text-sm font-bold transition-all duration-200
            ${isOutOfStock
              ? "bg-slate-100 text-slate-400 cursor-not-allowed"
              : "bg-[#137c72] hover:bg-[#0b5e58] text-white shadow-sm hover:shadow-md active:scale-95"
            }`}
        >
          {isOutOfStock ? "نفد المخزون" : <span className="inline-flex items-center justify-center gap-2"><ShoppingCart size={16} aria-hidden="true" />أضف للسلة</span>}
        </button>
      </div>
    </Link>
  );
}
