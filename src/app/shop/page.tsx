import Link from "next/link";
import type { Metadata } from "next";
import ProductCard from "@/components/ProductCard";
import OrderButton from "@/components/OrderButton";
import { categoryLabels, type Category } from "@/lib/products";
import { getProducts } from "@/lib/db";
import { getSite } from "@/lib/config";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Browse handmade crochet keychains and plushies — ready to ship or made to order.",
};

const filters: { key: Category | "all"; label: string }[] = [
  { key: "all", label: "Everything" },
  { key: "keychains", label: categoryLabels.keychains },
  { key: "plushies", label: categoryLabels.plushies },
];

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const [site, { products }] = await Promise.all([getSite(), getProducts()]);
  const active: Category | "all" =
    category === "keychains" || category === "plushies" ? category : "all";

  const visible =
    active === "all"
      ? products
      : products.filter((p) => p.category === active);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="font-serif text-4xl font-semibold uppercase tracking-[0.12em] text-mist sm:text-5xl">
            All pieces
          </h1>
          <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.3em] text-fog">
            Handmade crochet · Made to order · Jeddah
          </p>
        </div>
        <OrderButton dmUrl={site.dmUrl} whatsappUrl={site.whatsappUrl} />
      </div>

      {/* Category filter */}
      <div className="mt-8 flex flex-wrap gap-2">
        {filters.map((f) => {
          const isActive = f.key === active;
          const href = f.key === "all" ? "/shop" : `/shop?category=${f.key}`;
          return (
            <Link
              key={f.key}
              href={href}
              className={`rounded-full px-5 py-2 text-[12px] font-medium uppercase tracking-[0.14em] transition ${
                isActive
                  ? "bg-accent text-ink"
                  : "border border-line bg-panel text-fog hover:border-accent/60 hover:text-mist"
              }`}
            >
              {f.label}
            </Link>
          );
        })}
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>

      {visible.length === 0 && (
        <p className="mt-16 text-center text-fog">
          Nothing here yet — check back soon.
        </p>
      )}
    </div>
  );
}
