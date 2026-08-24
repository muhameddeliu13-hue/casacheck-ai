import { ALLOWED_MIME_TYPES, MAX_FILES, MAX_FILE_SIZE_BYTES } from "./schema";

export interface FileValidationError {
  fileName: string;
  reason: string;
}

/**
 * Sanitizza il nome di un file: rimuove percorsi, caratteri non sicuri e
 * limita la lunghezza, mantenendo l'estensione riconosciuta.
 */
export function sanitizeFileName(name: string): string {
  const base = name.split(/[/\\]/).pop() ?? "file";
  const cleaned = base
    .normalize("NFKD")
    .replace(/[^\w.\- ]/g, "")
    .trim()
    .slice(0, 100);
  return cleaned || "file";
}

export interface FileToValidate {
  name: string;
  type: string;
  size: number;
}

/**
 * Valida un insieme di file secondo i limiti di dimensione, numero e MIME type
 * consentiti (immagini JPEG/PNG/WEBP e PDF).
 */
export function validateFiles(files: FileToValidate[]): FileValidationError[] {
  const errors: FileValidationError[] = [];

  if (files.length > MAX_FILES) {
    errors.push({
      fileName: "-",
      reason: `Puoi caricare al massimo ${MAX_FILES} file per analisi.`,
    });
  }

  for (const file of files) {
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      errors.push({
        fileName: file.name,
        reason: "Formato non supportato. Sono ammessi immagini (JPEG, PNG, WEBP) e PDF.",
      });
      continue;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      errors.push({
        fileName: file.name,
        reason: `Il file supera la dimensione massima consentita (${Math.round(
          MAX_FILE_SIZE_BYTES / (1024 * 1024)
        )} MB).`,
      });
    }
    if (file.size === 0) {
      errors.push({ fileName: file.name, reason: "Il file risulta vuoto." });
    }
  }

  return errors;
}
