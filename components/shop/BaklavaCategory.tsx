import Image from "next/image";
import Link from "next/link";
import type { FaqItem } from "@/lib/faq";
import { formatToman } from "@/lib/format";
import type { ProductDetail } from "@/lib/types";

export const baklavaTitle = "خرید باقلوا استانبولی و عربی | قیمت باقلوا کیلویی";
export const baklavaDescription =
  "خرید باقلوا استانبولی و عربی کریم‌اوغلو؛ مدل‌های پسته‌ای و گردویی، آشیانه و کادایوف را ببینید و قیمت مدل‌های کیلویی و برشی را مقایسه کنید.";
export const baklavaImage = "/images/home/hero.webp";
export const baklavaImageAlt = "برش‌های باقلوای پسته‌ای در کنار استکان چای";

export const baklavaFaq: FaqItem[] = [
  {
    question: "قیمت باقلوا استانبولی در تهران را از کجا ببینم؟",
    answer: "قیمت مدل‌های کیلویی در جدول همین صفحه به تومان نمایش داده می‌شود. برای قیمت برش، صفحهٔ محصول و گزینهٔ فروش برشی را ببینید. هزینهٔ ارسال به آدرس تحویل بستگی دارد.",
  },
  {
    question: "فرق باقلوا استانبولی و عربی در مدل‌های فروشگاه چیست؟",
    answer: "در بخش استانبولی مدل‌های لایه‌ای، پسته‌ای و گردویی را می‌بینید. در بخش عربی، مدل‌های اسلایسی، آشیانه، کادایوف و شیرینی خشک عربی قرار دارند. واحد فروش و ترکیب هر مدل را در صفحهٔ محصول بررسی کنید.",
  },
  {
    question: "برای خرید باقلوا عمده چطور استعلام بگیرم؟",
    answer: "مدل، مقدار و تاریخ تحویل را در تماس با فروشگاه بگویید تا امکان پذیرش سفارش و قیمت آن بررسی شود.",
  },
];

const textLink = "font-medium text-brand-redDark underline underline-offset-4 hover:text-brand-red";

export function BaklavaCategoryHero() {
  return (
    <section className="grid items-center gap-6 overflow-hidden rounded-2xl bg-cocoa p-5 text-cream tablet:grid-cols-[1fr_260px] tablet:p-8 desktop:grid-cols-[1fr_420px]">
      <div className="flex flex-col items-start gap-4">
        <h1 className="font-fancy text-[38px] leading-tight text-cream tablet:text-[56px]">
          خرید باقلوا استانبولی و عربی
        </h1>
        <p className="max-w-[58ch] text-body leading-8 text-text-inverseMuted">
          باقلوای لایه‌ای پسته‌ای و گردویی، اسلایس عربی، آشیانه و کادایوف را از کاتالوگ کریم‌اوغلو انتخاب کنید. قیمت مدل‌های کیلویی و برشی را ببینید و امکان ارسال را با آدرس خود در تهران یا همدان بررسی کنید.
        </p>
        <div className="flex flex-wrap gap-3">
          <a href="#baklava-products" className="rounded-lg bg-honey px-4 py-3 text-bodySm font-bold text-brand-black hover:bg-honey-light">
            مدل‌های استانبولی
          </a>
          <a href="#arabic-baklava-products" className="rounded-lg border border-border-strong px-4 py-3 text-bodySm font-bold text-cream hover:bg-cocoa-light">
            مدل‌های عربی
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
      <h2 id="baklava-prices-heading" className="text-h2 text-text-primary">قیمت هر کیلو باقلوا استانبولی و عربی</h2>
      <p className="mt-3 max-w-[75ch] text-body leading-8 text-text-secondary">
        جدول، قیمت پایهٔ هر کیلو را از کاتالوگ فروشگاه نشان می‌دهد. برای مقایسهٔ قیمت باقلوا گردویی، به نام مدل دقت کنید؛ مدل‌های استانبولی، خشک عربی و برش‌ها واحد فروش متفاوتی دارند. برای قیمت هر برش، صفحهٔ همان محصول را باز کنید. هزینهٔ ارسال و بسته‌بندی انتخابی در سفارش محاسبه می‌شود.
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
                  <span className="mt-1 block font-normal text-text-secondary">{product.categoryLabel} · {variant.label}</span>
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

export function ArabicBaklavaIntro() {
  return (
    <div className="grid gap-5 rounded-2xl border border-border bg-surface p-4 tablet:grid-cols-2 tablet:items-center tablet:p-6">
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-cream-deep">
        <Image
          src="/images/shop/arabic-baklava-assortment.webp"
          alt="نمای نزدیک از آشیانهٔ رشته‌ای، رول پسته و برش‌های باقلوای عربی"
          fill
          unoptimized
          className="object-cover"
        />
      </div>
      <div className="space-y-3">
        <h2 id="arabic-baklava-heading" className="text-h2 text-text-primary">خرید باقلوا عربی</h2>
        <p className="text-body leading-8 text-text-secondary">
          اگر تنوع بافت می‌خواهید، آشیانه و کادایوف رشته‌ای را کنار اسلایس‌های گردویی یا پسته‌ای مقایسه کنید. مدل‌های برشی برای امتحان چند طعم و مدل کیلویی برای سفارش مقدار مشخص مناسب‌اند.
        </p>
        <Link href="/shop/arabic-baklava" className={textLink}>فیلتر و مرتب‌سازی در دستهٔ باقلوا عربی</Link>
      </div>
    </div>
  );
}

export function BaklavaBuyingGuide() {
  return (
    <section aria-labelledby="baklava-guide-heading" className="space-y-5 rounded-2xl border border-border bg-bg-secondary p-5 tablet:p-8">
      <h2 id="baklava-guide-heading" className="text-h2 text-text-primary">راهنمای خرید باقلوا برای هدیه و پذیرایی</h2>
      <div className="grid gap-4 tablet:grid-cols-2">
        <article className="overflow-hidden rounded-xl bg-surface">
          <div className="relative aspect-[16/9] bg-cream-deep">
            <Image src="/images/home/baklava.webp" alt="نمای نزدیک از لایه‌های یک برش باقلوا" fill unoptimized className="object-cover" />
          </div>
          <div className="space-y-2 p-5">
            <h3 className="text-h3 text-text-primary">باقلوا استانبولی برای طعم پسته یا گردو</h3>
            <p className="text-body leading-8 text-text-secondary">
              برای مقایسهٔ دو طعم، یک برش پسته‌ای و یک برش گردویی انتخاب کنید. اگر از قبل طعم مورد علاقهٔ مهمان‌ها را می‌دانید، در مدل کیلویی مقدار سفارش را متناسب با تعداد نفرات انتخاب کنید. میکس برای پذیرایی با هر دو طعم آسان‌تر است.
            </p>
            <a href="#baklava-products" className={textLink}>مقایسهٔ مدل‌های استانبولی</a>
          </div>
        </article>
        <article className="overflow-hidden rounded-xl bg-surface">
          <div className="relative aspect-[16/9] bg-cream-deep">
            <Image src="/images/home/arabic-baklava.webp" alt="باقلواهای عربی رول‌شده، لوزی و آشیانه در یک سینی" fill unoptimized className="object-cover" />
          </div>
          <div className="space-y-2 p-5">
            <h3 className="text-h3 text-text-primary">باقلوا عربی برای تنوع شکل و بافت</h3>
            <p className="text-body leading-8 text-text-secondary">
              برای چیدن یک سینی متنوع می‌توانید مدل‌های رشته‌ای و برشی را کنار هم بگذارید. پیش از سفارش هدیه، تعداد تکه‌ها، اندازهٔ برش و گزینه‌های بسته‌بندی هر محصول را بررسی کنید.
            </p>
            <a href="#arabic-baklava-products" className={textLink}>مقایسهٔ مدل‌های عربی</a>
          </div>
        </article>
      </div>
      <div className="grid gap-4 tablet:grid-cols-2">
        <div className="space-y-2 rounded-xl bg-surface p-5">
          <h3 className="text-h3 text-text-primary">قیمت بسته را چطور مقایسه کنیم؟</h3>
          <ul className="list-disc space-y-2 ps-5 text-body leading-7 text-text-secondary">
            <li>برای مدل‌های وزنی، قیمت هر کیلو را در وزن سفارش بر حسب کیلو ضرب کنید.</li>
            <li>برای مدل‌های برشی، قیمت و اندازهٔ هر برش را در صفحهٔ محصول بررسی کنید.</li>
            <li>برای حساسیت به مغزها، ترکیب و احتمال تماس با پسته یا گردو را از فروشگاه بپرسید.</li>
          </ul>
        </div>
        <div className="space-y-2 rounded-xl bg-surface p-5">
          <h3 className="text-h3 text-text-primary">خرید باقلوا در تهران و همدان</h3>
          <ol className="list-decimal space-y-2 ps-5 text-body leading-7 text-text-secondary">
            <li>مدل، وزن یا تعداد را در صفحهٔ محصول انتخاب کنید.</li>
            <li>برای بررسی ارسال، آدرس تحویل را وارد کنید. برای خرید حضوری، <Link href="/branches" className={textLink}>آدرس و ساعات کاری شعب</Link> را ببینید.</li>
            <li>برای سفارش عمده یا هدیه با زمان مشخص، از <Link href="/contact" className={textLink}>فروشگاه</Link> دربارهٔ مقدار قابل سفارش و زمان تحویل استعلام بگیرید.</li>
          </ol>
        </div>
      </div>
      <p className="text-bodySm text-text-secondary">
        برای آشنایی با خمیر لایه‌ای و مغز این شیرینی، <a href="https://www.britannica.com/topic/baklava" className={textLink}>مدخل باقلوا در بریتانیکا</a> را بخوانید.
      </p>
    </section>
  );
}
