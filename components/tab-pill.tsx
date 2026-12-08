"use client";

import { MODE_COPY, MODE_ORDER, type TabMode } from "@/lib/rizzly";
import { ChatIcon, StoryIcon } from "./icons";

interface TabPillProps {
  mode: TabMode;
  onChange: (mode: TabMode) => void;
}

export function TabPill({ mode, onChange }: TabPillProps) {
  return (
    <div
      role="group"
      aria-label="Elige el tipo de imagen"
      className="flex gap-1 rounded-full border border-white/90 bg-white/65 p-1.5 shadow-[inset_0_1px_3px_rgba(76,43,184,0.06)] backdrop-blur-md"
    >
      {MODE_ORDER.map((id) => {
        const active = mode === id;
        const Icon = id === "chat" ? ChatIcon : StoryIcon;

        return (
          <button
            key={id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(id)}
            className={`flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-3 py-3 text-[13px] font-bold transition-all duration-200 sm:px-4 sm:text-[13.5px] ${
              active
                ? "bg-white text-ink shadow-pill"
                : "text-ink-soft hover:bg-white/50 hover:text-ink"
            }`}
          >
            <Icon
              className={`h-[17px] w-[17px] transition-colors ${
                active ? "text-violet-600" : "text-ink-soft/80"
              }`}
            />
            {MODE_COPY[id].label}
          </button>
        );
      })}
    </div>
  );
}
