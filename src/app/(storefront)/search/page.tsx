import { searchProducts } from "@/lib/search";
import { ProductCard, type ProductCardData } from "@/components/storefront/ProductCard";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();

  const results = query.length >= 2 ? await searchProducts(query) : [];

  const cards: ProductCardData[] = results.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    brandName: r.brandName,
    basePriceNpr: r.basePriceNpr,
    mrpNpr: r.mrpNpr,
    bestseller: r.bestseller,
    inStock: r.inStock,
    stockLabel: r.inStock ? "In stock" : "Out of stock",
    avgRating: null,
    reviewCount: 0,
    thumbnailUrl: r.thumbnail,
  }));

  return (
    <main className="max-w-[1440px] min-[1600px]:max-w-[1520px] mx-auto px-6 py-5">
      <h1 className="text-xl font-bold text-ink mb-1">{query ? `Search results for "${query}"` : "Search"}</h1>
      <div className="text-muted text-xs mb-4">{cards.length} results</div>

      {query.length < 2 ? (
        <div className="bg-white border border-line rounded-lg p-10 text-center text-muted">
          Type at least 2 characters to search.
        </div>
      ) : cards.length === 0 ? (
        <div className="bg-white border border-line rounded-lg p-10 text-center text-muted">
          No products found for &quot;{query}&quot;. Try a different search term.
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {cards.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </main>
  );
}
