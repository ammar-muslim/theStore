import { getActiveBanners, queryProducts, getCategoryTree } from "@/lib/store-queries";
import HomeClient from "./HomeClient";

export default async function HomePage() {
  const [heroBanners, promoBanners, featured, deals, newest, categories] =
    await Promise.all([
      getActiveBanners("HERO"),
      getActiveBanners("PROMO_GRID"),
      queryProducts({ featuredOnly: true, limit: 8, sort: "rating" }),
      queryProducts({ dealsOnly: true, limit: 8, sort: "discount" }),
      queryProducts({ newOnly: true, limit: 8, sort: "newest" }),
      getCategoryTree(),
    ]);

  return (
    <HomeClient
      heroBanners={heroBanners}
      promoBanners={promoBanners}
      featuredProducts={featured.products}
      dealProducts={deals.products}
      newProducts={newest.products}
      categories={categories}
    />
  );
}