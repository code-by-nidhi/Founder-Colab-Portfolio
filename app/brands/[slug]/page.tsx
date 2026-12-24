import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TitlePage from "@/components/title/TitlePage";
import { BRANDS, getBrand } from "@/lib/brands";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return BRANDS.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const brand = getBrand((await params).slug);
  return { title: brand ? `${brand.name} — Gourav Gupta` : "Not found" };
}

export default async function BrandPage({ params }: Props) {
  const brand = getBrand((await params).slug);
  if (!brand) notFound();
  return <TitlePage brand={brand} brands={BRANDS} />;
}
