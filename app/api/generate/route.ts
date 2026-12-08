import { GoogleGenAI } from "@google/genai/web";
import { NextResponse } from "next/server";
import { isStyleId, isTabMode } from "@/lib/rizzly";
import {
  RESPONSE_SCHEMA,
  SYSTEM_PROMPT,
  buildUserPrompt,
  type GeneratedSuggestion,
} from "@/lib/prompts";

// OpenNext runs this Worker on Cloudflare's global network. Next 16 deprecated
// the separate Edge runtime, so the supported Node runtime is used here.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Stable free-tier models. The public response never mentions the provider.
// Note: gemini-2.5-flash is retired for new API keys, so 3.5 is the working
// equivalent. Both names can still be overridden from the environment.
const PRIMARY_MODEL = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash";
const FALLBACK_MODEL =
  process.env.GEMINI_FALLBACK_MODEL?.trim() || "gemini-3.5-flash-lite";
// Last-resort model used only when both configured models are saturated.
const LAST_RESORT_MODEL = "gemini-3.6-flash";

const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BASE64_LENGTH = 8 * 1024 * 1024; // ~6 MB of binary data
const MAX_REQUEST_BYTES = 10 * 1024 * 1024;

interface GenerateBody {
  imageBase64?: unknown;
  mimeType?: unknown;
  mode?: unknown;
  style?: unknown;
}

function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

function getErrorStatus(cause: unknown): number | undefined {
  if (cause && typeof cause === "object" && "status" in cause) {
    const status = (cause as { status?: unknown }).status;
    if (typeof status === "number") return status;
  }
  return undefined;
}

function getErrorMessage(cause: unknown): string {
  return cause instanceof Error ? cause.message : String(cause);
}

function shouldFallback(cause: unknown): boolean {
  const status = getErrorStatus(cause);
  if (status && [404, 408, 429, 500, 502, 503, 504].includes(status)) {
    return true;
  }

  if (cause instanceof Error && cause.name === "AbortError") {
    return true;
  }

  return /429|RESOURCE_EXHAUSTED|rate limit|quota|not found|404|UNAVAILABLE|503|overload|timeout|abort/i.test(
    getErrorMessage(cause),
  );
}

/**
 * Maps an internal failure to a friendly message. The real error is only
 * written to the server terminal, never sent to the browser.
 */
function failureResponse(cause: unknown) {
  const status = getErrorStatus(cause);
  const message = getErrorMessage(cause);

  const isRateLimited =
    status === 429 || /429|RESOURCE_EXHAUSTED|rate limit|quota/i.test(message);

  const isOverloaded =
    status === 503 || /UNAVAILABLE|high demand|overload/i.test(message);

  if (isRateLimited || isOverloaded) {
    return jsonError(
      "El servidor está ocupado en este momento. Intenta de nuevo en unos segundos.",
      503,
    );
  }

  return jsonError(
    "No se pudo procesar la captura. Verifica tu conexión e intenta otra vez.",
    502,
  );
}

function cleanReply(value: string): string {
  return value
    .replace(/^["“”'‘’]+|["“”'‘’]+$/g, "")
    .replace(/^(opci[oó]n|respuesta)\s*\d+\s*[:.)-]\s*/i, "")
    .replace(/^\d+[.)]\s*/, "")
    // The house style never opens questions/exclamations with ¿ or ¡.
    .replace(/[¿¡]/g, "")
    .trim();
}

function parseSuggestions(raw: string): GeneratedSuggestion[] | null {
  let text = raw.trim();
  if (!text) return null;

  text = text
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start === -1 || end <= start) return null;
    try {
      parsed = JSON.parse(text.slice(start, end + 1));
    } catch {
      return null;
    }
  }

  if (!parsed || typeof parsed !== "object") return null;

  const rawSuggestions = (parsed as { suggestions?: unknown }).suggestions;
  if (!Array.isArray(rawSuggestions)) return null;

  const suggestions: GeneratedSuggestion[] = [];
  for (const item of rawSuggestions) {
    if (!item || typeof item !== "object") continue;

    const replySource = (item as { reply?: unknown }).reply;
    const tipSource = (item as { tip?: unknown }).tip;
    if (typeof replySource !== "string") continue;

    const reply = cleanReply(replySource);
    if (!reply) continue;

    const tip =
      typeof tipSource === "string" ? tipSource.trim().replace(/\.$/, "") : "";

    suggestions.push({
      reply,
      tip: tip || "Mensaje corto, natural y con gancho",
    });

    if (suggestions.length === 3) break;
  }

  return suggestions.length === 3 ? suggestions : null;
}

async function generateWithModel(
  ai: GoogleGenAI,
  model: string,
  imageBase64: string,
  mimeType: string,
  prompt: string,
): Promise<string> {
  const response = await ai.models.generateContent({
    model,
    contents: [
      { inlineData: { mimeType, data: imageBase64 } },
      { text: prompt },
    ],
    config: {
      systemInstruction: SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseSchema: RESPONSE_SCHEMA,
      temperature: 0.95,
      topP: 0.95,
      maxOutputTokens: 4096,
      // Short chat replies do not need thinking tokens; this keeps latency low.
      // Lite variants reject this field, so it is only sent to full models.
      ...(model.includes("lite")
        ? {}
        : { thinkingConfig: { thinkingBudget: 0 } }),
    },
  });

  return response.text ?? "";
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_BYTES) {
    return jsonError(
      "La imagen es demasiado grande. Sube una captura más liviana.",
      413,
    );
  }

  let body: GenerateBody;
  try {
    body = (await request.json()) as GenerateBody;
  } catch {
    return jsonError("No pudimos leer la solicitud.", 400);
  }

  if (typeof body.imageBase64 !== "string" || !body.imageBase64.trim()) {
    return jsonError("Falta la imagen de la conversación o historia.", 400);
  }

  if (!isTabMode(body.mode)) {
    return jsonError("El modo debe ser 'chat' o 'story'.", 400);
  }

  if (!isStyleId(body.style)) {
    return jsonError("El estilo seleccionado no es válido.", 400);
  }

  // Accept both raw Base64 and "data:image/...;base64,..." strings, and prefer
  // the MIME type declared inside the data URL (it is the real one).
  const rawMime =
    typeof body.mimeType === "string" ? body.mimeType.toLowerCase().trim() : "";
  let mimeType = rawMime === "image/jpg" ? "image/jpeg" : rawMime;

  let imageBase64 = body.imageBase64.trim();
  const dataUrlMatch = imageBase64.match(
    /^data:(image\/[a-z0-9.+-]+);base64,([\s\S]*)$/i,
  );
  if (dataUrlMatch) {
    const declaredMime = dataUrlMatch[1].toLowerCase();
    mimeType = declaredMime === "image/jpg" ? "image/jpeg" : declaredMime;
    imageBase64 = dataUrlMatch[2];
  }

  imageBase64 = imageBase64.replace(/\s+/g, "");

  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    return jsonError("La imagen debe ser JPG, PNG o WebP.", 400);
  }

  if (imageBase64.length > MAX_BASE64_LENGTH) {
    return jsonError(
      "La imagen es demasiado grande. Sube una captura más liviana.",
      413,
    );
  }

  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(imageBase64)) {
    return jsonError("La imagen no está en un formato válido.", 400);
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    console.error(
      "[api/generate] GEMINI_API_KEY no está configurada en el servidor.",
    );
    return jsonError(
      "El servicio de respuestas no está disponible en este momento. Intenta más tarde.",
      500,
    );
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      // Our own fallback chain handles retries; the SDK's 5 internal attempts
      // can otherwise keep one saturated model busy for over 30 seconds.
      timeout: 18_000,
      retryOptions: { attempts: 1 },
    },
  });
  const prompt = buildUserPrompt(body.mode, body.style);

  const models = [PRIMARY_MODEL, FALLBACK_MODEL, LAST_RESORT_MODEL].filter(
    (model, index, list) => Boolean(model) && list.indexOf(model) === index,
  );

  let suggestions: GeneratedSuggestion[] | null = null;
  let lastError: unknown = null;

  for (let index = 0; index < models.length; index += 1) {
    const model = models[index];
    const hasFallback = index < models.length - 1;

    try {
      const raw = await generateWithModel(
        ai,
        model,
        imageBase64,
        mimeType,
        prompt,
      );

      suggestions = parseSuggestions(raw);

      if (suggestions) {
        if (process.env.NODE_ENV !== "production") {
          console.info(`[api/generate] Respuestas generadas con ${model}.`);
        }
        break;
      }

      lastError = new Error(`El modelo ${model} devolvió un JSON inválido.`);
      console.error("[api/generate] JSON inválido:", raw.slice(0, 500));

      if (!hasFallback) break;
      console.warn(
        `[api/generate] Reintentando con ${models[index + 1]} por respuesta inválida...`,
      );
    } catch (cause) {
      lastError = cause;
      // Full provider error only in the server terminal, for debugging.
      console.error(`[api/generate] Falló ${model}:`, cause);

      if (!hasFallback || !shouldFallback(cause)) {
        return failureResponse(cause);
      }

      console.warn(`[api/generate] Reintentando con ${models[index + 1]}...`);
    }
  }

  if (!suggestions) {
    return failureResponse(lastError);
  }

  return NextResponse.json(
    { suggestions },
    { headers: { "Cache-Control": "no-store" } },
  );
}
