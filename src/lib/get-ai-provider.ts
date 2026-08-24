import type { AIProvider } from "./ai-provider";
import { AnthropicProvider } from "./anthropic-provider";

let providerInstance: AIProvider | null = null;

/**
 * Punto unico di accesso al provider AI configurato. Per aggiungere un nuovo
 * provider (es. OpenAI) è sufficiente implementare l'interfaccia AIProvider
 * e sostituire/estendere questa funzione, senza toccare il resto dell'app.
 */
export function getAIProvider(): AIProvider {
  if (!providerInstance) {
    providerInstance = new AnthropicProvider();
  }
  return providerInstance;
}
