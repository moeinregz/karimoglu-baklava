import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { Container } from "@/components/ui/Container";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { ShopCategoryNav } from "@/components/shop/ShopCategoryNav";
import { FilterPanel } from "@/components/shop/FilterPanel";
import { MobileFilterBar } from "@/components/shop/MobileFilterBar";
import { ShopToolbar } from "@/components/shop/ShopToolbar";
import { ProductGrid } from "@/components/shop/ProductGrid";
import { ShopEmptyState } from "@/components/shop/ShopEmptyState";
import { ShopPagination } from "@/components/shop/ShopPagination";
import { FaqAccordion } from "@/components/shop/FaqAccordion";
import { CategoryViewTracker } from "@/components/shop/CategoryViewTracker";
import { categoryShowcase } from "@/lib/mock-data";
import { getCatalogProducts, getProductDetailById } from "@/lib/server/catalog";
import { filterProducts, paginate, parseShopSearchParams, sortProducts } from "@/lib/shop";
import { buildListingCanonical } from "@/lib/seo/canonical";
import { absoluteUrl, SITE_NAME } from "@/lib/seo/siteConfig";
import { ArabicBaklavaIntro, BaklavaBuyingGuide, BaklavaCategoryHero, BaklavaPriceGuide, baklavaDescription, baklavaFaq, baklavaImage, baklavaImageAlt, baklavaTitle } from "@/components/shop/BaklavaCategory";
import { generalFaq } from "@/lib/faq";
import { getArticlesForCategory } from "@/lib/content/articles";
import type { ProductCategory } from "@/lib/types";

// داده‌ها از PostgreSQL می‌آیند؛ صفحه نباید موقع Build (بدون دسترسی به دیتابیس) استاتیک ساخته و ثابت بماند.
export const dynamic = "force-dynamic";

interface CategoryPageProps {
  params: { category: string };
  searchParams: Record<string, string | string[] | undefined>;
}

function getCategory(slug: string) {
  return categoryShowcase.find((c) => c.id === slug);
}

export function generateStaticParams() {
  return categoryShowcase.map((c) => ({ category: c.id }));
}

export function generateMetadata({ params, searchParams }: CategoryPageProps): Metadata {
  const category = getCategory(params.category);
  if (!category) return {};

  const hasSearchOrFilter = Boolean(
    searchParams.q || searchParams.unit || searchParams.sort || searchParams.min || searchParams.max || searchParams.avail || searchParams.rating,
  );

  const isBaklava = category.id === "baklava";
  const canonical = buildListingCanonical(`/shop/${category.id}`, searchParams);
  const title = isBaklava ? baklavaTitle : `خرید ${category.label}`;
  const description = isBaklava ? baklavaDescription : category.metaDescription;

  return {
    title,
    description,
    alternates: { canonical },
    robots: hasSearchOrFilter ? { index: false, follow: true } : undefined,
    ...(isBaklava && {
      openGraph: {
        title: `${title} | ${SITE_NAME}`,
        description,
        url: canonical,
        siteName: SITE_NAME,
        locale: "fa_IR",
        type: "website",
        images: [{ url: baklavaImage, width: 820, height: 1025, alt: baklavaImageAlt }],
      },
      twitter: { card: "summary_large_image", title, description, images: [baklavaImage] },
    }),
  };
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const category = getCategory(params.category);
  if (!category) notFound();

  const categoryId = category.id as ProductCategory;
  const filters = parseShopSearchParams(searchParams);
  const isBaklava = categoryId === "baklava";
  const catalog = await getCatalogProducts();
  const filtered = filterProducts(catalog, filters, categoryId);
  const sorted = sortProducts(filtered, filters.sort);
  const { items, totalPages, currentPage, totalItems } = paginate(sorted, filters.page ?? 1);

  const hasActiveFilters = Boolean(
    filters.q || (filters.unit && filters.unit.length) || filters.onlyAvailable || filters.minPrice || filters.maxPrice,
  );

  const usp = new URLSearchParams(
    Object.entries(searchParams).flatMap(([k, v]) =>
      v === undefined ? [] : Array.isArray(v) ? v.map((x) => [k, x] as [string, string]) : [[k, v] as [string, string]],
    ),
  );

  const relatedCategories = categoryShowcase.filter((c) => c.id !== category.id).slice(0, 4);
  const relatedArticles = getArticlesForCategory(categoryId);

  const showBaklavaGuide = isBaklava && currentPage === 1 && !hasActiveFilters;
  const arabicProducts = showBaklavaGuide
    ? sortProducts(catalog.filter((product) => product.category === "arabic-baklava"), "popular")
    : [];
  const visibleProducts = [...items, ...arabicProducts];
  const priceProducts = showBaklavaGuide
    ? (await Promise.all(
        catalog.filter((product) => (product.category === categoryId || product.category === "arabic-baklava") && product.isAvailable)
          .map((product) => getProductDetailById(product.id)),
      )).filter((product) => product !== undefined)
    : [];
  const pageUrl = absoluteUrl(buildListingCanonical(`/shop/${category.id}`, searchParams));
  const breadcrumbId = `${pageUrl}#breadcrumb`;
  const itemListId = `${pageUrl}#products`;

  const itemListSchema = isBaklava ? {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": pageUrl,
        url: pageUrl,
        name: baklavaTitle,
        description: baklavaDescription,
        inLanguage: "fa-IR",
        image: absoluteUrl(baklavaImage),
        breadcrumb: { "@id": breadcrumbId },
        ...(visibleProducts.length > 0 && { mainEntity: { "@id": itemListId } }),
      },
      {
        "@type": "BreadcrumbList",
        "@id": breadcrumbId,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "خانه", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "فروشگاه", item: absoluteUrl("/shop") },
          { "@type": "ListItem", position: 3, name: category.label, item: pageUrl },
        ],
      },
      ...(visibleProducts.length > 0 ? [{
        "@type": "ItemList",
        "@id": itemListId,
        itemListElement: visibleProducts.map((product, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: product.name,
          url: absoluteUrl(`/product/${product.slug}`),
        })),
      }] : []),
    ],
  } : {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `خرید ${category.label}`,
    description: category.metaDescription,
  };

  return (
    <div className="py-6 tablet:py-10">
      <CategoryViewTracker category={categoryId} />
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema).replace(/</g, "\\u003c") }}
      />
      <Container className="flex flex-col gap-6">
        <Breadcrumb
          items={[
            { label: "خانه", href: "/" },
            { label: "فروشگاه", href: "/shop" },
            { label: category.label },
          ]}
        />
        {showBaklavaGuide ? <BaklavaCategoryHero /> : (
          <div className="flex flex-col gap-2">
            <h1 className="text-h1Mobile tablet:text-h1 text-text-primary">
              {isBaklava ? "خرید باقلوا استانبولی" : category.label}
            </h1>
            <p className="max-w-[70ch] text-body text-text-secondary">{category.intro}</p>
          </div>
        )}

        <ShopCategoryNav activeCategory={categoryId} />

        {isBaklava && (
          <h2 id="baklava-products" className="scroll-mt-28 text-h2 text-text-primary">مدل‌های باقلوا استانبولی</h2>
        )}

        <Suspense fallback={<div className="h-11" />}>
          <MobileFilterBar resultCount={totalItems} />
        </Suspense>

        <div className="grid grid-cols-1 gap-8 desktop:grid-cols-[240px_1fr]">
          <aside className="hidden tablet:block" aria-label="فیلترها">
            <div className="sticky top-24 rounded-lg bg-surface p-4 shadow-sm">
              <Suspense fallback={<div className="h-64 animate-pulse rounded bg-bg-secondary" />}>
                <FilterPanel />
              </Suspense>
            </div>
          </aside>

          <div className="flex flex-col gap-6">
            <Suspense fallback={<div className="h-11 animate-pulse rounded bg-bg-secondary" />}>
              <ShopToolbar resultCount={totalItems} />
            </Suspense>

            {items.length > 0 ? (
              <>
                <ProductGrid products={items} />
                <ShopPagination
                  basePath={`/shop/${category.id}`}
                  currentPage={currentPage}
                  totalPages={totalPages}
                  searchParams={usp}
                />
              </>
            ) : (
              <ShopEmptyState hasActiveFilters={hasActiveFilters} clearFiltersHref={`/shop/${category.id}`} />
            )}
          </div>
        </div>

        {showBaklavaGuide && (
          <section id="arabic-baklava-products" aria-labelledby="arabic-baklava-heading" className="flex scroll-mt-24 flex-col gap-5">
            <ArabicBaklavaIntro />
            {arabicProducts.length > 0 ? <ProductGrid products={arabicProducts} /> : (
              <p className="text-body text-text-secondary">فعلاً مدل عربی در کاتالوگ آنلاین نمایش داده نمی‌شود.</p>
            )}
          </section>
        )}
        {showBaklavaGuide && <BaklavaPriceGuide products={priceProducts} />}
        {showBaklavaGuide && <BaklavaBuyingGuide />}

        <section aria-labelledby="related-categories-heading" className="flex flex-col gap-3 pt-6">
          <h2 id="related-categories-heading" className="text-h3 text-text-primary">
            دسته‌بندی‌های مرتبط
          </h2>
          <div className="flex flex-wrap gap-2">
            {relatedCategories.map((c) => (
              <Link
                key={c.id}
                href={`/shop/${c.id}`}
                className="rounded-full border border-border-strong px-4 py-2 text-bodySm text-text-secondary hover:border-brand-black hover:text-text-primary"
              >
                {c.label}
              </Link>
            ))}
          </div>
        </section>

        <section aria-labelledby="faq-heading" className="flex flex-col gap-4 pt-4">
          <h2 id="faq-heading" className="text-h3 text-text-primary">
            {isBaklava ? "سوالات متداول خرید باقلوا" : "سوالات متداول"}
          </h2>
          <FaqAccordion items={showBaklavaGuide ? [...baklavaFaq, ...generalFaq] : generalFaq} />
        </section>

        {relatedArticles.length > 0 && (
          <section aria-labelledby="related-articles-heading" className="flex flex-col gap-3 pt-4">
            <h2 id="related-articles-heading" className="text-h3 text-text-primary">
              {isBaklava ? "راهنماهای مرتبط با باقلوا" : "راهنمای مرتبط"}
            </h2>
            <div className="grid gap-4 tablet:grid-cols-2">
              {relatedArticles.map((article) => (
                <Link
                  key={article.slug}
                  href={`/blog/${encodeURIComponent(article.slug)}`}
                  className={`grid overflow-hidden rounded-xl border border-border bg-surface hover:border-brand-red ${article.cover ? "tablet:grid-cols-[130px_1fr]" : ""}`}
                >
                  {article.cover && (
                    <div className="relative aspect-[16/9] h-full min-h-28 bg-cream-deep tablet:aspect-auto">
                      <Image src={article.cover.src} alt={article.cover.alt} fill unoptimized className="object-cover" />
                    </div>
                  )}
                  <div className="space-y-2 p-4">
                    <p className="font-bold text-text-primary">{article.title}</p>
                    <p className="text-bodySm text-text-secondary">{article.metaDescription}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </Container>
    </div>
  );
}
