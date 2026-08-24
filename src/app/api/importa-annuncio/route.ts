import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { ingestListingFromUrl } from "@/lib/listing-ingestion";
import { isRateLimited } from "@/lib/rate-limit";

export const runtime = "nodejs";

const BodySchema = z.object({
  url: z.string().url(),
});

function getClientKey(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  return `import:${forwarded?.split(",")[0]?.trim() ?? "anonimo"}`;
}

/**
 * Endpoint dell'acquisizione automatica dell'annuncio: applica la
 * ListingIngestionPipeline (src/lib/listing-ingestion.ts). Restituisce
 * sempre un IngestionResult con uno stato esplicito (importato,
 * importato_parziale, richiede_conferma, bloccato, errore) e non lancia mai
 * un'eccezione non gestita: anche i fallimenti sono un risultato "normale"
 * da mostrare all'utente con un messaggio utile.
 */
export async function POST(req: NextRequest) {
  if (isRateLimited(getClientKey(req))) {
    return NextResponse.json(
      { ok: false, message: "Troppe richieste. Attendi un minuto prima di riprovare." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Corpo della richiesta non valido." }, { status: 400 });
  }

  const parsed = BodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Link non valido." }, { status: 400 });
  }

  const result = await ingestListingFromUrl({ url: parsed.data.url });
  return NextResponse.json({ ok: true, ...result });
}
