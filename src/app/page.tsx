import CategoryIndex from "@/components/home/CategoryIndex";
import HomeHero from "@/components/home/HomeHero";
import ProcessSteps from "@/components/home/ProcessSteps";
import ProductShelf from "@/components/home/ProductShelf";
import WholesaleBand from "@/components/home/WholesaleBand";

import { CATEGORIES } from "@/constants/categories";
import { getCategoryPreview, getLatestProducts } from "@/lib/api/products";

import type { Product } from "@/types/product";

const HOME_SHELVES = CATEGORIES.slice(0, 3);

function valueOrEmpty(result: PromiseSettledResult<Product[]>): Product[] {
  if (result.status === "fulfilled") return result.value;

  console.error("Homepage product request failed:", result.reason);
  return [];
}

export default async function HomePage() {
  const [latestResult, ...shelfResults] = await Promise.allSettled([
    getLatestProducts(11),
    ...HOME_SHELVES.map((category) => getCategoryPreview(category.slug, 4)),
  ]);

  const latest = valueOrEmpty(latestResult);

  return (
    <div className="mx-auto max-w-[1440px] px-3.5 pt-3 sm:px-6 sm:pt-5 lg:px-10">
      <div className="space-y-9 sm:space-y-12">
        <HomeHero featured={latest.slice(0, 3)} />


        <ProductShelf
          id="latest-heading"
          title="New arrivals"
          href="/products"
          products={latest.slice(3)}
        />

        {HOME_SHELVES.map((category, index) => (
          <ProductShelf
            key={category.slug}
            id={`${category.slug}-heading`}
            title={category.label}
            href={`/products?category=${category.slug}`}
            products={valueOrEmpty(shelfResults[index])}
          />
        ))}


      </div>

      <div className="h-14 sm:h-20" />
    </div>
  );
}