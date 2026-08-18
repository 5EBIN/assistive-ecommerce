import Link from "next/link";

type Category = { id: string; name: string; slug: string };
type StaticPage = { id: string; slug: string; title: string };

export function Footer({
  categories,
  staticPages,
  storeName,
}: {
  categories: Category[];
  staticPages: StaticPage[];
  storeName: string;
}) {
  return (
    <footer className="bg-[#10202f] text-[#9fb2c4] mt-10 py-8 text-sm">
      <div className="max-w-[1440px] min-[1600px]:max-w-[1520px] mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6 pb-6 border-b border-[#213548]">
        <div className="col-span-2 md:col-span-1">
          <div className="text-white text-xl font-extrabold mb-2">⚡ {storeName}</div>
          <p>Nepal&apos;s electronics store. Genuine products, secure payment, doorstep delivery.</p>
          <div className="flex gap-2 mt-3 flex-wrap">
            <span className="bg-[#1a2e40] px-2 py-1 rounded text-xs">connectIPS</span>
          </div>
        </div>
        <div>
          <h5 className="text-white font-semibold mb-2">Shop</h5>
          {categories.map((c) => (
            <Link key={c.id} href={`/category/${c.slug}`} className="block py-1 hover:text-white">
              {c.name}
            </Link>
          ))}
        </div>
        {staticPages.length > 0 && (
          <div>
            <h5 className="text-white font-semibold mb-2">Company</h5>
            {staticPages.map((p) => (
              <Link key={p.id} href={`/page/${p.slug}`} className="block py-1 hover:text-white">
                {p.title}
              </Link>
            ))}
          </div>
        )}
      </div>
      <div className="text-center pt-4 text-[#6c8198]">© {new Date().getFullYear()} {storeName}.</div>
    </footer>
  );
}
