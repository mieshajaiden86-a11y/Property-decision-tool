import type { Metadata } from "next";
import { PropertyTool } from "./property-tool";

export const metadata: Metadata = {
  title: "Property Decision Tool",
  description:
    "A white-label real-estate search, deal analysis, mapping, and field-action tool.",
};

export default function Home() {
  return <PropertyTool />;
}
