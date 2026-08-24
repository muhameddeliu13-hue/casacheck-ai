import { describe, expect, it } from "vitest";
import { sanitizeFileName, validateFiles } from "../file-handling";
import { MAX_FILE_SIZE_BYTES } from "../schema";

describe("sanitizeFileName", () => {
  it("rimuove i percorsi", () => {
    expect(sanitizeFileName("/etc/passwd/malicious.pdf")).toBe("malicious.pdf");
  });

  it("rimuove i caratteri non sicuri", () => {
    expect(sanitizeFileName("annuncio<script>.png")).not.toMatch(/[<>]/);
  });

  it("restituisce un nome di default se vuoto dopo la sanitizzazione", () => {
    expect(sanitizeFileName("***")).toBe("file");
  });
});

describe("validateFiles", () => {
  it("accetta file validi", () => {
    const errors = validateFiles([{ name: "foto.jpg", type: "image/jpeg", size: 1000 }]);
    expect(errors).toHaveLength(0);
  });

  it("rifiuta un MIME type non supportato", () => {
    const errors = validateFiles([{ name: "script.exe", type: "application/x-msdownload", size: 1000 }]);
    expect(errors.length).toBeGreaterThan(0);
  });

  it("rifiuta un file troppo grande", () => {
    const errors = validateFiles([
      { name: "grande.pdf", type: "application/pdf", size: MAX_FILE_SIZE_BYTES + 1 },
    ]);
    expect(errors.some((e) => e.reason.includes("dimensione"))).toBe(true);
  });

  it("rifiuta più di 8 file", () => {
    const files = Array.from({ length: 9 }, (_, i) => ({
      name: `foto${i}.jpg`,
      type: "image/jpeg",
      size: 1000,
    }));
    const errors = validateFiles(files);
    expect(errors.length).toBeGreaterThan(0);
  });
});
