import Image from "next/image";
import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { getAllArticles } from "@/lib/content/articles";

export const metadata: Metadata = {
  title: "راهنمای خرید و شناخت باقلوا",
  description: "راهنماها و مقالات باقلوا کریم‌اوغلو درباره انواع باقلوا، بسته‌بندی، نگهداری و مناسبت‌های هدیه.",
  alternates: { canonical: "/blog" },
};

export default function GuideIndexPage() {
  const articles = getAllArticles();

  return (
    <div className="py-6 tablet:py-10">
      <Container className="flex flex-col gap-8">
        <Breadcrumb items={[{ label: "خانه", href: "/" }, { label: "بلاگ" }]} />

        <div className="flex flex-col gap-2">
          <h1 className="text-h1Mobile tablet:text-h1 text-text-primary">راهنمای خرید و شناخت باقلوا</h1>
          <p className="max-w-[70ch] text-body text-text-secondary">
            راهنماهای کاربردی درباره انواع باقلوا، تفاوت باقلوای ایرانی، یزدی و استانبولی و انتخاب باقلوا برای خرید یا تهیه در خانه.
          </p>
        </div>

        {articles.length === 0 ? (
          <div className="rounded-lg bg-surface p-8 text-center text-bodySm text-text-muted shadow-sm">
            محتوای این بخش در حال آماده‌سازی است.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 tablet:grid-cols-2">
            {articles.map((article) => (
              <Link
                key={article.slug}
                href={`/blog/${encodeURIComponent(article.slug)}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-sm transition-colors hover:border-brand-red focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
              >
                {article.cover && (
                  <div className="relative aspect-[16/9] overflow-hidden bg-cream-deep">
                    <Image
                      src={article.cover.src}
                      alt={article.cover.alt}
                      fill
                      unoptimized
                      className="object-cover transition-transform duration-300 motion-safe:group-hover:scale-105"
                    />
                  </div>
                )}
                <div className="space-y-2 p-4 tablet:p-5">
                  <h2 className="text-h4 text-text-primary">{article.title}</h2>
                  <p className="text-bodySm text-text-secondary">{article.metaDescription}</p>
                </div>
              </Link>
            ))}
          </div>
        )}

        <div className="flex flex-wrap gap-3 pt-2">
          <Link href="/shop" className="rounded-md bg-brand-black px-5 py-2.5 text-bodySm text-white">
            مشاهده فروشگاه
          </Link>
        </div>
      </Container>
    </div>
  );
}
