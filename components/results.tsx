"use client";

import { useEffect, useRef, useState } from "react";
import { copyToClipboard } from "@/lib/clipboard";
import {
  CheckIcon,
  CopyIcon,
  LightbulbIcon,
  SpinnerIcon,
} from "./icons";

export interface Suggestion {
  reply: string;
  tip: string;
}

type CopyState = "idle" | "copied" | "error";

function CopyButton({ text }: { text: string }) {
  const [state, setState] = useState<CopyState>("idle");
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  async function handleCopy() {
    const copied = await copyToClipboard(text);
    setState(copied ? "copied" : "error");

    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => setState("idle"), 2000);
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={state === "copied" ? "Respuesta copiada" : "Copiar respuesta"}
      className={`inline-flex min-h-12 min-w-[88px] shrink-0 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-[12px] font-bold transition-all duration-200 active:scale-95 ${
        state === "copied"
          ? "border-emerald-200 bg-emerald-50 text-emerald-600"
          : state === "error"
            ? "border-rose-200 bg-rose-50 text-rose-600"
            : "border-violet-100 bg-white text-violet-700 shadow-sm hover:border-violet-200 hover:bg-violet-50"
      }`}
    >
      {state === "copied" ? (
        <>
          <CheckIcon className="h-3.5 w-3.5" />
          ¡Copiado!
        </>
      ) : state === "error" ? (
        "No se pudo"
      ) : (
        <>
          <CopyIcon className="h-3.5 w-3.5" />
          Copiar
        </>
      )}
    </button>
  );
}

interface ResultsProps {
  suggestions: Suggestion[];
  styleEmoji: string;
  styleLabel: string;
  modeLabel: string;
}

export function Results({
  suggestions,
  styleEmoji,
  styleLabel,
  modeLabel,
}: ResultsProps) {
  return (
    <section aria-labelledby="results-heading" aria-live="polite">
      <div className="mb-3 flex items-end justify-between gap-3 px-1">
        <div>
          <h2
            id="results-heading"
            className="text-[16px] font-extrabold tracking-tight text-ink"
          >
            Tus respuestas
          </h2>
          <p className="mt-0.5 text-[11px] font-medium text-ink-soft">
            Copia la que más te guste y pégala en el chat.
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white bg-white/85 px-2.5 py-1 text-[10px] font-bold text-violet-600 shadow-sm">
          <span aria-hidden>{styleEmoji}</span>
          {styleLabel}
        </span>
      </div>

      <div className="space-y-2.5">
        {suggestions.map((suggestion, index) => (
          <article
            key={`${index}-${suggestion.reply}`}
            className="group rounded-[20px] border border-white bg-white/90 p-3 shadow-[0_10px_30px_-22px_rgba(76,43,184,0.55)] backdrop-blur-sm transition-shadow duration-200 hover:shadow-[0_18px_40px_-24px_rgba(76,43,184,0.6)] sm:p-3.5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <span className="mb-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-violet-100 to-fuchsia-100 text-[10px] font-extrabold text-violet-600">
                  {index + 1}
                </span>
                <p className="break-words text-[14.5px] font-semibold leading-relaxed text-ink">
                  {suggestion.reply}
                </p>
              </div>
              <CopyButton text={suggestion.reply} />
            </div>

            <div className="mt-2.5 flex items-start gap-1.5 border-t border-dashed border-violet-100 pt-2.5">
              <LightbulbIcon className="mt-px h-3.5 w-3.5 shrink-0 text-amber-400" />
              <p className="text-[11px] font-medium leading-snug text-ink-soft">
                <span className="font-bold text-ink-soft/90">Intención: </span>
                {suggestion.tip}
              </p>
            </div>
          </article>
        ))}
      </div>

      <p className="mt-3 text-center text-[10.5px] font-medium text-ink-soft/80">
        Modo {modeLabel} · 3 opciones listas para copiar
      </p>
    </section>
  );
}

interface ResultsSkeletonProps {
  styleEmoji: string;
  styleLabel: string;
}

export function ResultsSkeleton({
  styleEmoji,
  styleLabel,
}: ResultsSkeletonProps) {
  return (
    <section role="status" aria-live="polite">
      <div className="mb-3 flex items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-2">
          <SpinnerIcon className="h-4 w-4 animate-spin text-violet-500" />
          <h2 className="text-[15px] font-extrabold tracking-tight text-ink">
            Escribiendo respuestas...
          </h2>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white bg-white/85 px-2.5 py-1 text-[10px] font-bold text-violet-600 shadow-sm">
          <span aria-hidden>{styleEmoji}</span>
          {styleLabel}
        </span>
      </div>

      <div className="space-y-2.5">
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="rounded-[20px] border border-white bg-white/80 p-3.5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 space-y-2">
                <div className="skeleton h-3 w-8" />
                <div className="skeleton h-4 w-full" />
                <div className="skeleton h-4 w-3/4" />
              </div>
              <div className="skeleton h-12 w-[88px] rounded-xl" />
            </div>
            <div className="mt-3 border-t border-dashed border-violet-100 pt-2.5">
              <div className="skeleton h-3 w-2/3" />
            </div>
          </div>
        ))}
      </div>

      <p className="mt-3 text-center text-[10.5px] font-medium text-ink-soft/80">
        Analizando los detalles de tu imagen...
      </p>
    </section>
  );
}
