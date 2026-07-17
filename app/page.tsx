import type { Metadata } from "next";
import { PropertyTool } from "./property-tool";

export const metadata: Metadata = {
  title: "Property Decision Tool",
  description:
    "A white-label territory search, property intelligence, deal analysis, mapping, and field-action tool.",
};

type HomeProps = {
  searchParams: Promise<{ embed?: string; brand?: string; accent?: string }>;
};

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  return <PropertyTool embedded={params.embed === "1"} initialBrand={params.brand} initialAccent={params.accent} />;
}
