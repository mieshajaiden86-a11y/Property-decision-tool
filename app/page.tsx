import type { Metadata } from "next";
import { PropertyTool } from "./property-tool";

export const metadata: Metadata = {
  title: "LeadCurate Property Decision Tool",
  description:
    "A white-label territory search, property intelligence, deal analysis, mapping, and field-action tool.",
};

export default function Home() {
  return <PropertyTool />;
}
