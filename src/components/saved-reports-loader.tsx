"use client";

import dynamic from "next/dynamic";

// I report vivono solo nel localStorage del browser: il componente viene
// caricato esclusivamente lato client per evitare disallineamenti con il
// rendering lato server (che non ha accesso al localStorage).
const SavedReportsClient = dynamic(
  () => import("@/components/saved-reports-client").then((m) => m.SavedReportsClient),
  { ssr: false }
);

export function SavedReportsLoader() {
  return <SavedReportsClient />;
}
