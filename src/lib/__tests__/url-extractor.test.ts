import { describe, expect, it } from "vitest";
import { assertSafeUrl, UrlFetchError } from "../url-extractor";

describe("assertSafeUrl", () => {
  it("accetta un URL http/https pubblico valido", () => {
    expect(() => assertSafeUrl("https://www.esempio-immobiliare.it/annuncio/123")).not.toThrow();
  });

  it("rifiuta un URL non valido", () => {
    expect(() => assertSafeUrl("non-un-url")).toThrow(UrlFetchError);
  });

  it("rifiuta protocolli diversi da http/https", () => {
    expect(() => assertSafeUrl("file:///etc/passwd")).toThrow(UrlFetchError);
    expect(() => assertSafeUrl("ftp://esempio.it/file")).toThrow(UrlFetchError);
  });

  it("blocca localhost e IP privati (protezione SSRF di base)", () => {
    expect(() => assertSafeUrl("http://localhost:3000/segreto")).toThrow(UrlFetchError);
    expect(() => assertSafeUrl("http://127.0.0.1/admin")).toThrow(UrlFetchError);
    expect(() => assertSafeUrl("http://192.168.1.1/router")).toThrow(UrlFetchError);
    expect(() => assertSafeUrl("http://10.0.0.5/interno")).toThrow(UrlFetchError);
    expect(() => assertSafeUrl("http://169.254.169.254/latest/meta-data")).toThrow(UrlFetchError);
  });
});
