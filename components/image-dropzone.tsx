"use client";

import {
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type KeyboardEvent,
} from "react";
import { MODE_COPY, type TabMode } from "@/lib/rizzly";
import { formatBytes, type ProcessedImage } from "@/lib/compress-image";
import {
  AlertIcon,
  ClipboardIcon,
  ImageIcon,
  PlusIcon,
  SpinnerIcon,
  XIcon,
} from "./icons";

interface ImageDropzoneProps {
  mode: TabMode;
  image: ProcessedImage | null;
  isProcessing: boolean;
  error: string | null;
  onFile: (file: File) => void;
  onClear: () => void;
}

export function ImageDropzone({
  mode,
  image,
  isProcessing,
  error,
  onFile,
  onClear,
}: ImageDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const copy = MODE_COPY[mode];

  function openPicker() {
    if (!isProcessing) inputRef.current?.click();
  }

  function handleInput(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) onFile(file);
    event.target.value = "";
  }

  function handleDrop(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) onFile(file);
  }

  function handleDragOver(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    if (!isDragging) setIsDragging(true);
  }

  function handleDragLeave(event: DragEvent<HTMLElement>) {
    const next = event.relatedTarget as Node | null;
    if (!next || !event.currentTarget.contains(next)) {
      setIsDragging(false);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openPicker();
    }
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        onChange={handleInput}
        aria-label="Subir imagen"
      />

      {image ? (
        <div className="animate-pop-in">
          <div
            className="relative overflow-hidden rounded-[22px] border border-violet-100 bg-[#f8f5ff]"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image.dataUrl}
              alt="Vista previa de la imagen subida"
              className="mx-auto max-h-[380px] w-full object-contain"
            />

            <button
              type="button"
              onClick={onClear}
              aria-label="Eliminar imagen"
              className="absolute right-3 top-3 grid h-12 w-12 place-items-center rounded-full bg-black/45 text-white shadow-md backdrop-blur-md transition hover:bg-black/65 active:scale-95"
            >
              <XIcon className="h-4 w-4" />
            </button>

            <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap items-center gap-1.5">
              <span className="rounded-full bg-black/45 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-md">
                {image.width} × {image.height}
              </span>
              <span className="rounded-full bg-black/45 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-md">
                {formatBytes(image.bytes)}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/90 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-white/90" />
                Optimizada
              </span>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between gap-3">
            <p className="min-w-0 truncate text-xs font-medium text-ink-soft">
              {image.fileName}
            </p>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={openPicker}
                className="min-h-12 rounded-full border border-violet-200 bg-white px-4 py-2 text-[12.5px] font-bold text-violet-700 shadow-sm transition hover:bg-violet-50 active:scale-95"
              >
                Cambiar
              </button>
              <button
                type="button"
                onClick={onClear}
                className="min-h-12 rounded-full border border-rose-100 bg-white px-4 py-2 text-[12.5px] font-bold text-rose-500 shadow-sm transition hover:bg-rose-50 active:scale-95"
              >
                Quitar
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={openPicker}
          onKeyDown={handleKeyDown}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragEnter={handleDragOver}
          onDragLeave={handleDragLeave}
          aria-label={`${copy.dropTitle}. ${copy.dropHint}`}
          aria-busy={isProcessing}
          className={`group flex w-full flex-col items-center justify-center gap-3 rounded-[22px] border-2 border-dashed px-5 py-9 text-center transition-all duration-200 ${
            isDragging
              ? "scale-[1.01] border-violet-400 bg-violet-50/90"
              : "border-[#d9ccff] bg-[#fbf9ff] hover:border-violet-300 hover:bg-[#f7f2ff]"
          } ${isProcessing ? "pointer-events-none" : ""}`}
        >
          <span
            className={`grid h-14 w-14 place-items-center rounded-2xl text-white shadow-violet transition-transform duration-200 ${
              isDragging
                ? "scale-110 bg-gradient-to-br from-violet-500 to-fuchsia-500"
                : "bg-gradient-to-br from-[#8b5cf6] via-[#a855f7] to-[#ec4899] group-hover:scale-105"
            }`}
          >
            {isProcessing ? (
              <SpinnerIcon className="h-6 w-6 animate-spin" />
            ) : (
              <PlusIcon className="h-7 w-7" />
            )}
          </span>

          <span className="block">
            <span className="block text-[14px] font-bold text-ink">
              {isProcessing
                ? "Optimizando imagen..."
                : isDragging
                  ? "Suelta la imagen aquí"
                  : copy.dropTitle}
            </span>
            <span className="mt-1 block text-xs font-medium text-ink-soft">
              {isProcessing ? "Un segundo, la dejamos liviana" : copy.dropHint}
            </span>
          </span>

          <span className="mt-0.5 hidden items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[10.5px] font-semibold text-violet-700 shadow-sm ring-1 ring-violet-100 sm:inline-flex">
            <ClipboardIcon className="h-3.5 w-3.5" />
            Pega con Ctrl/Cmd + V
          </span>
        </button>
      )}

      {error ? (
        <p
          role="alert"
          className="mt-2.5 flex items-start gap-1.5 text-xs font-semibold leading-snug text-rose-600"
        >
          <AlertIcon className="mt-px h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      ) : (
        !image && (
          <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[10.5px] font-medium text-ink-soft/80">
            <ImageIcon className="h-3.5 w-3.5" />
            JPG, PNG o WebP · se comprime a máx. 1024 px antes de enviarse
          </p>
        )
      )}
    </div>
  );
}
