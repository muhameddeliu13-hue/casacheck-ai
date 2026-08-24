import type { Metadata } from "next";
import { Suspense } from "react";
import { AnalizzaClient } from "@/components/analizza-client";

export const metadata: Metadata = {
  title: "Analizza un immobile — CasaCheck AI",
};

export default function AnalizzaPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 sm:px-8 py-12 sm:py-16">
      <Suspense fallback={null}>
        <AnalizzaClient />
      </Suspense>
    </div>
  );
}
