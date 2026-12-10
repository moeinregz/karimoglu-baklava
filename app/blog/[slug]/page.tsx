import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import { absoluteUrl, SITE_NAME } from "@/lib/seo/siteConfig";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import styles from "./article.module.css";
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
        <article className="mx-auto w-full max-w-5xl">
          <header className={`${styles.hero} ${article.cover ? styles.hasCover : ""}`}>
            <h1 className="font-fancy text-[38px] leading-tight tablet:text-[52px]">{article.title}</h1>
            {article.cover && (
              <figure className={styles.cover}>
                <Image {...article.cover} priority unoptimized />
                <figcaption>تصویر بازسازی‌شده برای مقایسهٔ انواع باقلوا</figcaption>
              </figure>
            )}
          </header>
          {/* eslint-disable-next-line react/no-danger */}
          <div className={styles.content} dangerouslySetInnerHTML={{ __html: article.bodyHtml }} />
          {article.relatedCategory && (
            <div className="mx-auto mt-10 flex max-w-3xl justify-center border-t border-border pt-7">
              <Link href={`/shop/${article.relatedCategory}`} className="rounded-lg bg-brand-redDark px-6 py-3 text-bodySm font-bold text-white hover:bg-brand-red">
                مشاهده و خرید باقلوا استانبولی
              </Link>
            </div>
          )}
        </article>
      </Container>
    </div>
  );
}
