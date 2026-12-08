const MAX_SIDE = 1024;
const QUALITY = 0.8;

export interface ProcessedImage {
  /** Data URL ready for <img src>. */
  dataUrl: string;
  /** Raw Base64 (no data: prefix) ready for Gemini. */
  base64: string;
  mimeType: "image/jpeg" | "image/webp";
  width: number;
  height: number;
  bytes: number;
  fileName: string;
}

export class ImageProcessingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImageProcessingError";
  }
}

interface LoadedSource {
  source: CanvasImageSource;
  width: number;
  height: number;
  cleanup: () => void;
}

function loadWithElement(file: File): Promise<LoadedSource> {
  const objectUrl = URL.createObjectURL(file);
  const image = new Image();
  image.decoding = "async";

  return new Promise<LoadedSource>((resolve, reject) => {
    image.onload = () => {
      resolve({
        source: image,
        width: image.naturalWidth,
        height: image.naturalHeight,
        cleanup: () => URL.revokeObjectURL(objectUrl),
      });
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(
        new ImageProcessingError(
          "No pudimos leer esta imagen. Prueba con JPG, PNG o WebP.",
        ),
      );
    };
    image.src = objectUrl;
  });
}

async function loadSource(file: File): Promise<LoadedSource> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fallback for formats the browser cannot decode with createImageBitmap.
    }
  }

  return loadWithElement(file);
}

/**
 * Resizes (max 1024px on the longest side) and re-encodes an image in the
 * browser, so the request stays small and fast.
 */
export async function compressImage(file: File): Promise<ProcessedImage> {
  if (!file.type.startsWith("image/")) {
    throw new ImageProcessingError(
      "El archivo debe ser una imagen (JPG, PNG o WebP).",
    );
  }

  if (file.size === 0) {
    throw new ImageProcessingError("La imagen está vacía. Prueba con otra.");
  }

  const loaded = await loadSource(file);

  try {
    if (!loaded.width || !loaded.height) {
      throw new ImageProcessingError("La imagen no tiene un tamaño válido.");
    }

    const scale = Math.min(1, MAX_SIDE / Math.max(loaded.width, loaded.height));
    const width = Math.max(1, Math.round(loaded.width * scale));
    const height = Math.max(1, Math.round(loaded.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");
    if (!context) {
      throw new ImageProcessingError(
        "Tu navegador no pudo procesar la imagen. Intenta con otro dispositivo.",
      );
    }

    // White background keeps transparent PNGs readable as JPEG.
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, width, height);
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(loaded.source, 0, 0, width, height);

    let mimeType: ProcessedImage["mimeType"] = "image/webp";
    let dataUrl = canvas.toDataURL(mimeType, QUALITY);

    // Safari/older browsers silently fall back to PNG when WebP is missing.
    if (!dataUrl.startsWith("data:image/webp")) {
      mimeType = "image/jpeg";
      dataUrl = canvas.toDataURL(mimeType, QUALITY);
    }

    const base64 = dataUrl.slice(dataUrl.indexOf(",") + 1);
    if (!base64) {
      throw new ImageProcessingError(
        "No pudimos comprimir la imagen. Prueba con otra captura.",
      );
    }

    return {
      dataUrl,
      base64,
      mimeType,
      width,
      height,
      bytes: Math.round((base64.length * 3) / 4),
      fileName: file.name || "captura",
    };
  } finally {
    loaded.cleanup();
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
