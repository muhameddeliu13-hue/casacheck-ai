import type { Metadata } from "next";
import { SavedReportsLoader } from "@/components/saved-reports-loader";

export const metadata: Metadata = {
  title: "I miei report — CasaCheck AI",
};

export default function SalvatiPage() {
  return (
    <div className="mx-auto max-w-5xl px-5 sm:px-8 py-12 sm:py-16">
      <SavedReportsLoader />
    </div>
  );
}
