// src/app/configure/[slug]/page.tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductsWithLiveRates } from "@/lib/getProductsWithLiveRates";
import { ConfiguratorWorkbench } from "@/components/ConfiguratorWorkbench";

interface ConfigurePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({
  params,
}: ConfigurePageProps): Promise<Metadata> {
  const { slug } = await params;
  const products = await getProductsWithLiveRates();
  const product = products.find((p) => p.slug === slug);

  if (!product) {
    return { title: "Specification Not Found | SteelSpec.io" };
  }

  return {
    title: `${product.name} (${product.standard}) Configurator | SteelSpec.io`,
    description: `${product.description} Calculate theoretical weights and generate instant B2B PDF quotes.`,
  };
}

export default async function ConfigurePage({ params }: ConfigurePageProps) {
  const { slug } = await params;
  const products = await getProductsWithLiveRates();
  const product = products.find((p) => p.slug === slug);

  if (!product) {
    notFound();
  }

  return <ConfiguratorWorkbench product={product} />;
}