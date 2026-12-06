/**
 * Cloudflare Worker: serve o jogo (pasta dist/) e a rota /api/mystery,
 * que pede um mistério novo ao Claude e só devolve se ele passar no validador.
 * A chave da API fica no segredo ANTHROPIC_API_KEY (wrangler secret put), nunca no navegador.
 */
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { BetaMessageParam } from "@anthropic-ai/sdk/resources/beta/messages/messages";
import { MysterySchema, validateMystery, type Mystery } from "../shared/mystery";
import { SAMPLE_MYSTERY } from "../shared/sample-mystery";
import { buildSystemPrompt, buildUserPrompt } from "./prompt";

export interface Env {
  ANTHROPIC_API_KEY?: string;
  /** Modelo do Claude. Padrão: claude-opus-5-5. */
  CLAUDE_MODEL?: string;
  /** "low" | "medium" | "high". Padrão: low (mistério curto não precisa de muito raciocínio). */
  CLAUDE_EFFORT?: "low" | "medium" | "high";
  ASSETS: Fetcher;
}

const MAX_ATTEMPTS = 3;
const SYSTEM_PROMPT = buildSystemPrompt();

type MysteryResponse = { mystery: Mystery; source: "ai" | "sample"; attempts: number; errors?: string[] };

export async function generateMystery(env: Env): Promise<MysteryResponse> {
  if (!env.ANTHROPIC_API_KEY) {
    return { mystery: SAMPLE_MYSTERY, source: "sample", attempts: 0, errors: ["ANTHROPIC_API_KEY não configurada"] };
  }

  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  const messages: BetaMessageParam[] = [{ role: "user", content: buildUserPrompt() }];
  let lastErrors: string[] = [];

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const response = await client.beta.messages.parse({
      model: env.CLAUDE_MODEL ?? "claude-opus-5-5",
      max_tokens: 8000,
      system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
      messages,
      output_config: { effort: env.CLAUDE_EFFORT ?? "low", format: betaZodOutputFormat(MysterySchema) },
      // Se um classificador de segurança recusar por engano, a API tenta outro modelo na mesma chamada.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    });

    if (response.stop_reason === "refusal" || !response.parsed_output) {
      lastErrors = [`resposta sem mistério (stop_reason=${response.stop_reason})`];
      break;
    }

    const result = validateMystery(response.parsed_output);
    if (result.ok) return { mystery: response.parsed_output, source: "ai", attempts: attempt };

    lastErrors = result.errors;
    // Devolve os erros ao modelo para ele corrigir o próprio caso (histórico só cresce, nunca é editado).
    messages.push({ role: "assistant", content: response.content });
    messages.push({
      role: "user",
      content: `O validador rejeitou este mistério:\n- ${result.errors.join("\n- ")}\nCorrija e devolva o mistério completo.`,
    });
  }

  return { mystery: SAMPLE_MYSTERY, source: "sample", attempts: MAX_ATTEMPTS, errors: lastErrors };
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/mystery") {
      if (request.method !== "POST") return json({ error: "use POST" }, 405);
      try {
        return json(await generateMystery(env));
      } catch (err) {
        console.error("falha ao gerar mistério", err);
        return json({ mystery: SAMPLE_MYSTERY, source: "sample", attempts: 0, errors: ["erro ao chamar a API"] });
      }
    }

    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
