"use client";

import { RESPONSE_STYLES, getStyle, type StyleId } from "@/lib/rizzly";
import { CheckIcon } from "./icons";

interface ModeGridProps {
  value: StyleId | null;
  onChange: (style: StyleId) => void;
}

export function ModeGrid({ value, onChange }: ModeGridProps) {
  const selected = value ? getStyle(value) : null;

  return (
    <section className="app-card p-4 sm:p-5" aria-labelledby="modes-heading">
      <div className="mb-3.5 flex items-start justify-between gap-3">
        <div>
          <h2
            id="modes-heading"
            className="text-[15px] font-extrabold tracking-tight text-ink"
          >
            Modo de respuesta
          </h2>
          <p className="mt-0.5 text-xs font-medium text-ink-soft">
            Elige el tono que quieres proyectar.
          </p>
        </div>

        {selected ? (
          <span className="animate-pop-in inline-flex shrink-0 items-center gap-1 rounded-full border border-violet-100 bg-white px-2.5 py-1 text-[10.5px] font-bold text-violet-700 shadow-sm">
            <span aria-hidden>{selected.emoji}</span>
            {selected.label}
          </span>
        ) : (
          <span className="shrink-0 rounded-full bg-[#f4efff] px-2.5 py-1 text-[10px] font-bold text-violet-500">
            Elige uno
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
        {RESPONSE_STYLES.map((style) => {
          const active = style.id === value;
          const wide = style.id === "salvada-epica";

          return (
            <button
              key={style.id}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(style.id)}
              className={`group relative min-h-[64px] overflow-hidden rounded-2xl border p-2.5 text-left transition-all duration-200 sm:p-3 ${
                style.cardClass
              } ${
                active
                  ? `${style.selectedClass} -translate-y-0.5`
                  : "border-white/70 hover:-translate-y-0.5 hover:shadow-md"
              } ${wide ? "col-span-2 flex items-center gap-3 py-3" : ""}`}
            >
              <span
                aria-hidden
                className={`grid shrink-0 place-items-center rounded-xl bg-white/85 text-[17px] shadow-sm ring-1 ring-white/80 transition-transform group-hover:scale-105 sm:text-[19px] ${
                  wide ? "h-9 w-9 sm:h-10 sm:w-10" : "mb-1.5 h-8 w-8 sm:mb-2 sm:h-9 sm:w-9"
                }`}
              >
                {style.emoji}
              </span>

              <span className={wide ? "min-w-0 pr-6" : "block"}>
                <span className="block text-[12.5px] font-bold leading-tight text-ink sm:text-[13px]">
                  {style.label}
                </span>
                <span className="mt-0.5 block text-[10px] font-medium leading-tight text-ink-soft sm:text-[10.5px]">
                  {style.tagline}
                </span>
              </span>

              {active ? (
                <span
                  className={`animate-pop-in absolute right-2.5 top-2.5 grid h-5 w-5 place-items-center rounded-full shadow-sm ${style.checkClass}`}
                >
                  <CheckIcon className="h-3 w-3" />
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </section>
  );
}
