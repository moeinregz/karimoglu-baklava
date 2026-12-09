import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Stagger, StaggerItem } from "@/components/fx/Reveal";
import { categoryShowcase } from "@/lib/mock-data";

export function CategoryShowcase() {
  return (
    <section aria-labelledby="category-heading" className="matte relative bg-bg-primary py-16 tablet:py-24">
      <Container className="flex flex-col gap-10">
        <SectionHeading id="category-heading" eyebrow="دسته‌بندی‌ها" title="از میان طعم‌های ما انتخاب کنید" />
        <Stagger className="grid grid-cols-2 gap-x-4 gap-y-8 tablet:grid-cols-3 desktop:grid-cols-6">
          {categoryShowcase.map((category) => (
            <StaggerItem key={category.id}>
              <Link
                href={`/shop/${category.id}`}
                className="group flex h-full flex-col items-center gap-3 rounded-[999px_999px_20px_20px] border-2 border-brand-black bg-surface p-2 pb-4 text-center shadow-hard transition-[transform,box-shadow] duration-300 hover:-translate-y-2 hover:translate-x-1 hover:shadow-hard-lg"
              >
                <div className="arch relative aspect-[4/5] w-full overflow-hidden border-2 border-brand-black bg-cream-deep">
                  <Image
                    src={`/images/home/${category.id}.webp`}
                    alt=""
                    fill
                    unoptimized
                    className="object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-110"
                  />
                </div>
                <div className="px-1">
                  <h3 className="font-fancy text-[22px] leading-tight text-text-primary transition-colors group-hover:text-brand-red">
                    {category.id === "baklava" ? "خرید باقلوا استانبولی" : category.label}
                  </h3>
                  <p className="text-caption text-text-muted">{category.description}</p>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </section>
  );
}
