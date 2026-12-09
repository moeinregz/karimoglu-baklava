import Image from "next/image";
import Link from "next/link";
import type { FaqItem } from "@/lib/faq";
import { formatToman } from "@/lib/format";
import type { ProductDetail } from "@/lib/types";

export const baklavaTitle = "خرید باقلوا استانبولی و قیمت باقلوا کیلویی";
export const baklavaDescription =
  "خرید باقلوا استانبولی کریم‌اوغلو؛ قیمت هر کیلو باقلوا پسته‌ای، گردویی و مخلوط را مقایسه کنید و برای سفارش آنلاین در تهران و همدان، مدل دلخواهتان را انتخاب کنید.";
export const baklavaImage = "/images/home/hero.webp";
export const baklavaImageAlt = "برش‌های باقلوای پسته‌ای در کنار استکان چای";

export const baklavaFaq: FaqItem[] = [
  {
    question: "قیمت باقلوا استانبولی در تهران را از کجا ببینم؟",
    answer: "قیمت مدل‌های کیلویی در جدول همین صفحه به تومان نمایش داده می‌شود. برای قیمت برش، صفحهٔ محصول و گزینهٔ فروش برشی را ببینید. هزینهٔ ارسال به آدرس تحویل بستگی دارد.",
  },
  {
    question: "برای خرید باقلوا عمده چطور استعلام بگیرم؟",
    answer: "مدل، مقدار و تاریخ تحویل را در تماس با فروشگاه بگویید تا امکان پذیرش سفارش و قیمت آن بررسی شود.",
  },
];

const textLink = "font-medium text-brand-redDark underline underline-offset-4 hover:text-brand-red";

export function BaklavaCategoryHero() {
  return (
    <section className="grid items-center gap-6 overflow-hidden rounded-xl border border-border bg-cream p-5 tablet:grid-cols-[1fr_240px] tablet:p-8 desktop:grid-cols-[1fr_300px]">
      <div className="flex flex-col items-start gap-4">
        <h1 className="font-fancy text-[38px] leading-tight text-text-primary tablet:text-[52px]">
          خرید باقلوا استانبولی کریم‌اوغلو
        </h1>
        <p className="max-w-[58ch] text-body leading-8 text-text-secondary">
          بین باقلوای پسته‌ای، گردویی و مخلوط انتخاب کنید. قیمت باقلوا کیلویی را مقایسه کنید یا برای پذیرایی کوچک‌تر، مدل‌های برشی را ببینید. سفارش آنلاین از شعب تحت پوشش در تهران و همدان امکان‌پذیر است.
        </p>
        <div className="flex flex-wrap gap-3">
          <a href="#baklava-products" className="rounded-lg bg-brand-redDark px-4 py-3 text-bodySm font-bold text-white hover:bg-brand-red">
            مشاهده باقلواها
          </a>
          <a href="#baklava-prices" className="rounded-lg border border-border-strong bg-surface px-4 py-3 text-bodySm font-bold text-text-primary hover:bg-bg-secondary">
            قیمت باقلوا کیلویی
          </a>
        </div>
      </div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-cocoa">
        <Image src={baklavaImage} alt={baklavaImageAlt} fill priority unoptimized className="object-cover object-[50%_66%]" />
      </div>
    </section>
  );
}

export function BaklavaPriceGuide({ products }: { products: ProductDetail[] }) {
  const rows = products.flatMap((product) =>
    (product.saleTypes.find((group) => group.type === "weight")?.variants ?? [])
      .filter((variant) => variant.isAvailable && variant.price > 0)
      .map((variant) => ({ product, variant })),
  );

  return (
    <section id="baklava-prices" aria-labelledby="baklava-prices-heading" className="scroll-mt-28 rounded-xl border border-border bg-surface p-5 tablet:p-8">
      <h2 id="baklava-prices-heading" className="text-h2 text-text-primary">قیمت هر کیلو باقلوا استانبولی و انواع کیلویی</h2>
      <p className="mt-3 max-w-[75ch] text-body leading-8 text-text-secondary">
        جدول، قیمت پایهٔ هر کیلو را از کاتالوگ فروشگاه نشان می‌دهد. برای مقایسهٔ قیمت باقلوا گردویی، به نام مدل دقت کنید؛ نسخهٔ استانبولی، گردویی سوپر و برش‌ها واحد فروش و قیمت متفاوتی دارند. هزینهٔ ارسال و بسته‌بندی انتخابی در سفارش محاسبه می‌شود.
      </p>
      {rows.length ? (
        <table className="mt-4 w-full text-right text-bodySm">
          <thead className="bg-bg-secondary text-text-primary">
            <tr>
              <th scope="col" className="p-3">باقلوا و مدل فروش</th>
              <th scope="col" className="p-3">قیمت هر کیلو</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ product, variant }) => (
              <tr key={`${product.id}-${variant.id}`} className="border-b border-border">
                <th scope="row" className="p-3 font-medium">
                  <Link href={`/product/${product.slug}`} className={textLink}>{product.name}</Link>
                  <span className="mt-1 block font-normal text-text-secondary">{variant.label}</span>
                </th>
                <td className="p-3 text-text-primary">{formatToman(variant.price)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="mt-4 text-bodySm text-text-secondary">در حال حاضر مدل کیلویی قابل سفارش در کاتالوگ نمایش داده نمی‌شود.</p>
      )}
    </section>
  );
}

export function BaklavaBuyingGuide() {
  return (
    <section aria-labelledby="baklava-guide-heading" className="rounded-xl border border-border bg-bg-secondary p-5 tablet:p-8">
      <h2 id="baklava-guide-heading" className="text-h2 text-text-primary">راهنمای خرید باقلوا</h2>
      <div className="mt-4 grid gap-4 tablet:grid-cols-2">
        <div className="rounded-lg bg-surface p-5">
          <h3 className="text-h3 text-text-primary">پسته‌ای، گردویی یا مخلوط؟</h3>
          <p className="mt-2 text-body leading-8 text-text-secondary">
            باقلوای پسته‌ای را برای طعم پسته، گردویی را برای طعم گردو و مدل مخلوط را برای پذیرایی با هر دو طعم انتخاب کنید. اگر اولین بار است سفارش می‌دهید، مدل برشی راهی است که پیش از خرید کیلویی طعم دلخواهتان را پیدا کنید. برای آشنایی با این شیرینی لایه‌ای، مدخل <a href="https://www.britannica.com/topic/baklava" className={textLink}>باقلوا در دانشنامهٔ بریتانیکا</a> را ببینید.
          </p>
        </div>
        <div className="rounded-lg bg-surface p-5">
          <h3 className="text-h3 text-text-primary">خرید باقلوا استانبولی در تهران و همدان</h3>
          <p className="mt-2 text-body leading-8 text-text-secondary">
            برای خرید آنلاین، مدل و مقدار را انتخاب کنید و آدرس تحویل را وارد کنید تا امکان ارسال بررسی شود. اگر قصد خرید حضوری دارید، آدرس و ساعت کاری را در <Link href="/branches" className={textLink}>صفحهٔ شعب کریم‌اوغلو</Link> ببینید.
          </p>
        </div>
      </div>
      <p className="mt-4 text-body leading-8 text-text-secondary">
        اگر می‌خواهید مدل‌هایی مثل اسلایس‌های عربی را هم مقایسه کنید، <Link href="/shop/arabic-baklava" className={textLink}>انواع باقلوا عربی</Link> را ببینید.
      </p>
      <p className="mt-3 text-body leading-8 text-text-secondary">
        برای سفارش باقلوا در تعداد بالا، از <Link href="/contact" className={textLink}>راه‌های تماس با کریم‌اوغلو</Link> دربارهٔ مقدار قابل سفارش، قیمت و زمان تحویل استعلام بگیرید.
      </p>
    </section>
  );
}
