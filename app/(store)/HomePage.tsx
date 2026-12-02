import { getActiveBanners, queryProducts, getCategoryTree } from "@/lib/store-queries";
import HomeClient from "./HomeClient";

export default async function HomePage() {
  const [heroBanners, promoBanners, featured, deals, newest, categories] =
    await Promise.all([
      await getActiveBanners("HERO"),
      await getActiveBanners("PROMO_GRID"),
      await queryProducts({ featuredOnly: true, limit: 8, sort: "rating" }),
      await queryProducts({ dealsOnly: true, limit: 8, sort: "discount" }),
      await queryProducts({ newOnly: true, limit: 8, sort: "newest" }),
      await getCategoryTree(),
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