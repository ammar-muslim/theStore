import { getProductBySlug, getProductReviews, getRelatedProducts } from "@/lib/store-queries";
import { notFound } from "next/navigation";
import ProductPageClient from "./ProductPageClient";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(decodeURIComponent(slug));
  if (!product) notFound();

  const reviews = await getProductReviews(product.id);
  const related = await getRelatedProducts(product, 4);

  return <ProductPageClient product={product} reviews={reviews} related={related} />;
}
