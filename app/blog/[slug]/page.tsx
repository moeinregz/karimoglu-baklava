import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import { absoluteUrl, SITE_NAME } from "@/lib/seo/siteConfig";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { getAllArticles, getArticleBySlug } from "@/lib/content/articles";

interface ArticlePageProps {
  params: { slug: string };
}

export function generateStaticParams() {
  return getAllArticles().map((a) => ({ slug: a.slug }));
}

export function generateMetadata({ params }: ArticlePageProps): Metadata {
  const article = getArticleBySlug(params.slug);
  if (!article) return {};

  return {
    title: article.title,
    description: article.metaDescription,
    keywords: article.keywords,
    alternates: { canonical: `/blog/${encodeURIComponent(article.slug)}` },
    openGraph: {
      title: article.title,
      description: article.metaDescription,
      type: "article",
      url: `/blog/${encodeURIComponent(article.slug)}`,
      publishedTime: article.publishedAt,
      ...(article.cover && { images: [{ url: article.cover.src, width: article.cover.width, height: article.cover.height, alt: article.cover.alt }] }),
    },
  };
}

export default function ArticlePage({ params }: ArticlePageProps) {
  const article = getArticleBySlug(params.slug);
  if (!article) notFound();

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.metaDescription,
    datePublished: article.publishedAt,
    inLanguage: "fa-IR",
    mainEntityOfPage: absoluteUrl(`/blog/${encodeURIComponent(article.slug)}`),
    publisher: { "@type": "Organization", name: SITE_NAME },
    ...(article.cover && { image: absoluteUrl(article.cover.src) }),
  };

  return (
    <div className="py-6 tablet:py-10">
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <Container className="flex flex-col gap-6">
        <Breadcrumb
          items={[
            { label: "خانه", href: "/" },
            { label: "بلاگ", href: "/blog" },
            { label: article.title },
          ]}
        />
        <article className="mx-auto w-full max-w-3xl">
          <h1 className="font-fancy text-[38px] leading-tight text-text-primary tablet:text-[52px]">{article.title}</h1>
          {article.cover && (
            <figure className="mt-6">
              <Image {...article.cover} priority unoptimized className="max-h-[440px] w-full rounded-xl object-cover" />
              <figcaption className="mt-2 text-caption text-text-secondary">تصاویر مقاله برای نمایش تفاوت ظاهری انواع باقلوا ساخته شده‌اند.</figcaption>
            </figure>
          )}
          {/* eslint-disable-next-line react/no-danger */}
          <div
            className="mt-6 space-y-4 text-body leading-8 text-text-secondary [&_a]:font-bold [&_a]:text-brand-redDark [&_a]:underline [&_dd]:mb-3 [&_dt]:font-bold [&_figure]:rounded-xl [&_figure]:bg-surface [&_figure]:p-3 [&_figcaption]:pt-2 [&_figcaption]:text-caption [&_h2]:scroll-mt-24 [&_h2]:pt-6 [&_h2]:text-h2 [&_h2]:text-text-primary [&_img]:mx-auto [&_img]:max-h-96 [&_img]:w-full [&_img]:rounded-lg [&_img]:object-cover [&_nav]:rounded-xl [&_nav]:bg-bg-secondary [&_nav]:p-5 [&_ol]:list-decimal [&_ol]:ps-6"
            dangerouslySetInnerHTML={{ __html: article.bodyHtml }}
          />
        </article>
        {article.relatedCategory && (
          <div className="pt-4">
            <Link href={`/shop/${article.relatedCategory}`} className="rounded-md bg-brand-black px-5 py-2.5 text-bodySm text-white">
              مشاهده محصولات مرتبط
            </Link>
          </div>
        )}
      </Container>
    </div>
  );
}
