import type { Metadata } from "next";
import { PricingClient } from "@/components/pricing/PricingClient";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Choose Monthly or Yearly Pro to unlock all courses and the Learnlexey AI tutor.",
};

export default function PricingPage() {
  return (
    <main className="flex-1">
      <PricingClient />
    </main>
  );
}
