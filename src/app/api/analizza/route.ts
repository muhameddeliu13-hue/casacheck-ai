import { NextRequest, NextResponse } from "next/server";
import { AnalyzeRequestSchema } from "@/lib/schema";
import { generateReport } from "@/lib/report-generator";
import { validateFiles, sanitizeFileName } from "@/lib/file-handling";
import { isRateLimited } from "@/lib/rate-limit";

export const runtime = "nodejs";

function getClientKey(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() ?? "anonimo";
}

export async function POST(req: NextRequest) {
  const clientKey = getClientKey(req);

  if (isRateLimited(clientKey)) {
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

  const parsed = AnalyzeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: "Dati del modulo non validi.",
        issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
      },
      { status: 400 }
    );
  }

  const { property, files } = parsed.data;

  if (files.length > 0 && !property.consentToFileAnalysis) {
    return NextResponse.json(
      { ok: false, message: "È necessario dare il consenso esplicito all'analisi dei file caricati." },
      { status: 400 }
    );
  }

  const fileValidationErrors = validateFiles(
    files.map((f) => ({ name: f.name, type: f.mimeType, size: f.sizeBytes }))
  );
  if (fileValidationErrors.length > 0) {
    return NextResponse.json(
      { ok: false, message: "Uno o più file non sono validi.", issues: fileValidationErrors },
      { status: 400 }
    );
  }

  const sanitizedFiles = files.map((f) => ({ ...f, name: sanitizeFileName(f.name) }));

  // Non registriamo mai il contenuto completo del testo/annuncio o dei documenti nei log.
  console.info(
    `[analizza] richiesta ricevuta: ${sanitizedFiles.length} file, testo di ${property.listingText.length} caratteri`
  );

  const result = await generateReport({ property, files: sanitizedFiles });

  // I file caricati esistono solo nello scope di questa richiesta: non vengono
  // persistiti né scritti su disco, quindi non è necessaria alcuna pulizia esplicita.

  if (!result.ok) {
    const status = result.errorCode === "NOT_CONFIGURED" ? 503 : 502;
    return NextResponse.json({ ok: false, message: result.message, code: result.errorCode }, { status });
  }

  return NextResponse.json({ ok: true, report: result.report });
}
