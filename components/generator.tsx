"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  MODE_COPY,
  getStyle,
  type StyleId,
  type TabMode,
} from "@/lib/rizzly";
import {
  ImageProcessingError,
  compressImage,
  type ProcessedImage,
} from "@/lib/compress-image";
import { ImageDropzone } from "./image-dropzone";
import { ModeGrid } from "./mode-grid";
import { Results, ResultsSkeleton, type Suggestion } from "./results";
import { TabPill } from "./tab-pill";
import {
  AlertIcon,
  ImageIcon,
  LockIcon,
  ShieldIcon,
  SparklesIcon,
  SpinnerIcon,
  WandIcon,
} from "./icons";

type Status = "idle" | "loading" | "success" | "error";

interface GenerateResponse {
  suggestions?: Suggestion[];
  error?: string;
}

// The free AI tier gets saturated in short spikes. When the API answers with a
// temporary status, one automatic retry usually succeeds without the user
// having to tap "Generar" again.
const MAX_ATTEMPTS = 2;
const RETRY_DELAY_MS = 1_500;
const REQUEST_TIMEOUT_MS = 60_000;
const RETRYABLE_STATUSES = new Set([429, 502, 503, 504]);

const GENERIC_ERROR =
  "No pudimos generar las respuestas. Intenta de nuevo en un momento.";

function wait(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export function Generator() {
  const [mode, setMode] = useState<TabMode>("chat");
  const [image, setImage] = useState<ProcessedImage | null>(null);
  const [style, setStyle] = useState<StyleId | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [retrying, setRetrying] = useState(false);

  const resultsRef = useRef<HTMLDivElement>(null);
  const processingId = useRef(0);

  const copy = MODE_COPY[mode];
  const activeStyle = style ? getStyle(style) : null;
  const isLoading = status === "loading";
  const canGenerate = Boolean(image && style) && !isLoading && !isProcessing;

  const handleFile = useCallback(async (file: File) => {
    const id = ++processingId.current;
    setImageError(null);
    setError(null);
    setIsProcessing(true);

    try {
      const processed = await compressImage(file);
      if (id !== processingId.current) return;

      setImage(processed);
      setSuggestions([]);
      setStatus("idle");
    } catch (cause) {
      if (id !== processingId.current) return;
      setImageError(
        cause instanceof ImageProcessingError
          ? cause.message
          : "No pudimos procesar la imagen. Intenta con otra captura.",
      );
    } finally {
      if (id === processingId.current) setIsProcessing(false);
    }
  }, []);

  // Paste a screenshot from anywhere on the page (Ctrl/Cmd + V).
  useEffect(() => {
    function handlePaste(event: ClipboardEvent) {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      const items = event.clipboardData?.items;
      if (!items) return;

      for (const item of Array.from(items)) {
        if (item.kind === "file" && item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) {
            event.preventDefault();
            void handleFile(file);
          }
          return;
        }
      }
    }

    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [handleFile]);

  // Avoid the browser opening a dropped file when it lands outside the upload zone.
  useEffect(() => {
    function preventFileDrop(event: DragEvent) {
      if (event.dataTransfer?.types?.includes("Files")) {
        event.preventDefault();
      }
    }

    window.addEventListener("dragover", preventFileDrop);
    window.addEventListener("drop", preventFileDrop);
    return () => {
      window.removeEventListener("dragover", preventFileDrop);
      window.removeEventListener("drop", preventFileDrop);
    };
  }, []);

  function handleClearImage() {
    processingId.current += 1;
    setImage(null);
    setImageError(null);
    setIsProcessing(false);
    setSuggestions([]);
    setStatus("idle");
    setError(null);
    setRetrying(false);
  }

  function handleModeChange(next: TabMode) {
    if (next === mode) return;
    setMode(next);
    setSuggestions([]);
    setStatus("idle");
    setError(null);
    setRetrying(false);
  }

  function handleStyleChange(next: StyleId) {
    setStyle((current) => (current === next ? null : next));
    setSuggestions([]);
    setStatus("idle");
    setError(null);
    setRetrying(false);
  }

  async function handleGenerate() {
    if (!image || !style || isLoading) return;

    setStatus("loading");
    setSuggestions([]);
    setError(null);
    setRetrying(false);

    const payload = JSON.stringify({
      imageBase64: image.base64,
      mimeType: image.mimeType,
      mode,
      style,
    });

    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
      const controller = new AbortController();
      const timeout = window.setTimeout(
        () => controller.abort(),
        REQUEST_TIMEOUT_MS,
      );

      try {
        const response = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          signal: controller.signal,
        });

        const data = (await response
          .json()
          .catch(() => null)) as GenerateResponse | null;

        if (!response.ok) {
          const message = data?.error || GENERIC_ERROR;

          // Saturation is temporary: wait a moment and retry once for the user.
          if (
            attempt < MAX_ATTEMPTS &&
            RETRYABLE_STATUSES.has(response.status)
          ) {
            lastError = new Error(message);
            setRetrying(true);
            await wait(RETRY_DELAY_MS);
            continue;
          }

          throw new Error(message);
        }

        const nextSuggestions = Array.isArray(data?.suggestions)
          ? data.suggestions
              .filter(
                (item): item is Suggestion =>
                  Boolean(item) &&
                  typeof item.reply === "string" &&
                  item.reply.trim().length > 0,
              )
              .slice(0, 3)
          : [];

        if (nextSuggestions.length === 0) {
          throw new Error("La respuesta llegó vacía. Intenta generar otra vez.");
        }

        setSuggestions(nextSuggestions);
        setStatus("success");
        setRetrying(false);
        window.setTimeout(() => {
          resultsRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }, 150);
        return;
      } catch (cause) {
        const isAbort =
          cause instanceof DOMException && cause.name === "AbortError";

        lastError = isAbort
          ? new Error(
              "La generación tardó demasiado. Revisa tu conexión e intenta de nuevo.",
            )
          : cause instanceof Error
            ? cause
            : new Error("Algo salió mal. Intenta de nuevo.");

        // A dropped connection can also be transient, but a timeout is not
        // retried to avoid making the user wait twice as long.
        const isNetworkError = !isAbort && cause instanceof TypeError;
        if (attempt < MAX_ATTEMPTS && isNetworkError) {
          setRetrying(true);
          await wait(RETRY_DELAY_MS);
          continue;
        }

        break;
      } finally {
        window.clearTimeout(timeout);
      }
    }

    setStatus("error");
    setRetrying(false);
    setError(lastError?.message ?? GENERIC_ERROR);
  }

  const helper = retrying
    ? "El servidor está ocupado. Reintentando automáticamente..."
    : isLoading
      ? "Analizando tu imagen. Unos segundos..."
      : isProcessing
        ? "Optimizando la imagen en tu navegador..."
        : !image
          ? "Sube una captura para empezar."
          : !style
            ? "Ahora elige un modo de respuesta."
            : "Todo listo: generaremos 3 opciones.";

  return (
    <main className="mx-auto flex w-full max-w-[560px] flex-col gap-4 px-4 pb-[calc(2.5rem+env(safe-area-inset-bottom))] pt-[calc(1.25rem+env(safe-area-inset-top))] sm:gap-5 sm:pt-[calc(2.5rem+env(safe-area-inset-top))]">
      <header
        className="animate-fade-up flex items-center justify-between gap-3"
        aria-label="RizzlyAI"
      >
        <div className="flex items-center gap-3">
          <div className="relative grid h-11 w-11 place-items-center rounded-[15px] bg-gradient-to-br from-[#8b5cf6] via-[#a855f7] to-[#ec4899] text-white shadow-violet">
            <SparklesIcon className="h-6 w-6" />
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-amber-300 ring-2 ring-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[22px] font-extrabold leading-none tracking-[-0.03em] text-ink">
                Rizzly<span className="text-violet-600">AI</span>
              </h1>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.08em] text-emerald-700">
                Gratis
              </span>
            </div>
            <p className="mt-1 text-[11.5px] font-medium text-ink-soft">
              Respuestas con onda, sin paywall
            </p>
          </div>
        </div>

        <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-white bg-white/70 px-2.5 py-1.5 text-[10px] font-bold text-ink-soft shadow-sm backdrop-blur sm:inline-flex">
          <ShieldIcon className="h-3.5 w-3.5 text-violet-500" />
          Privado
        </span>
      </header>

      <div className="animate-fade-up [animation-delay:60ms]">
        <TabPill mode={mode} onChange={handleModeChange} />
      </div>

      <section
        aria-label={copy.title}
        className="app-card animate-fade-up p-4 [animation-delay:110ms] sm:p-5"
      >
        <div className="mb-3 flex items-start gap-2.5">
          <span
            className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${
              mode === "chat"
                ? "bg-[#f2ecff] text-violet-600"
                : "bg-pink-50 text-pink-500"
            }`}
          >
            <ImageIcon className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-[15px] font-extrabold tracking-tight text-ink">
              {copy.title}
            </h2>
            <p className="mt-0.5 text-xs font-medium text-ink-soft">
              {copy.subtitle}
            </p>
          </div>
        </div>

        <ImageDropzone
          mode={mode}
          image={image}
          isProcessing={isProcessing}
          error={imageError}
          onFile={handleFile}
          onClear={handleClearImage}
        />
      </section>

      <div className="animate-fade-up [animation-delay:160ms]">
        <ModeGrid value={style} onChange={handleStyleChange} />
      </div>

      <div className="animate-fade-up space-y-2 [animation-delay:210ms]">
        <button
          type="button"
          onClick={handleGenerate}
          disabled={!canGenerate}
          className="group relative flex min-h-14 w-full items-center justify-center gap-2.5 overflow-hidden rounded-[20px] bg-gradient-to-r from-[#ffe066] via-[#ffcf3d] to-[#ffb703] px-6 py-4 text-base font-extrabold text-[#3b2a06] shadow-gold transition-all duration-200 hover:brightness-[1.04] active:scale-[0.99] disabled:opacity-45 disabled:shadow-none disabled:saturate-50"
        >
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(120deg,transparent_25%,rgba(255,255,255,0.6)_48%,transparent_72%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
          {isLoading ? (
            <>
              <SpinnerIcon className="h-5 w-5 animate-spin" />
              {retrying ? "Reintentando..." : "Generando respuestas..."}
            </>
          ) : (
            <>
              <WandIcon className="h-5 w-5" />
              Generar respuestas
            </>
          )}
        </button>

        <p
          className="flex items-center justify-center gap-1.5 text-center text-[10.5px] font-semibold text-ink-soft/85"
          aria-live="polite"
        >
          {isLoading ? (
            <SparklesIcon className="h-3 w-3 text-amber-400" />
          ) : canGenerate ? (
            <SparklesIcon className="h-3 w-3 text-amber-400" />
          ) : (
            <LockIcon className="h-3 w-3" />
          )}
          {helper}
        </p>
      </div>

      {error ? (
        <div
          role="alert"
          className="animate-fade-up flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-[12.5px] font-semibold leading-snug text-rose-700"
        >
          <AlertIcon className="mt-px h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      <div ref={resultsRef} className="scroll-mt-5">
        {isLoading && activeStyle ? (
          <ResultsSkeleton
            styleEmoji={activeStyle.emoji}
            styleLabel={activeStyle.label}
          />
        ) : null}

        {!isLoading && suggestions.length > 0 && activeStyle ? (
          <Results
            suggestions={suggestions}
            styleEmoji={activeStyle.emoji}
            styleLabel={activeStyle.label}
            modeLabel={copy.label}
          />
        ) : null}
      </div>

      <footer className="mt-1 flex flex-col items-center gap-1.5 pb-2 text-center">
        <p className="flex items-center justify-center gap-1.5 text-[10.5px] font-semibold text-ink-soft/90">
          <LockIcon className="h-3.5 w-3.5 text-violet-400" />
          Tu imagen se procesa al instante y no se almacena.
        </p>
        <p className="text-[10px] font-medium text-ink-soft/65">
          RizzlyAI · Sin registro · Sin paywall
        </p>
      </footer>
    </main>
  );
}
