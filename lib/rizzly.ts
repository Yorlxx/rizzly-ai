export type TabMode = "chat" | "story";

export type StyleId =
  | "gracioso"
  | "coquetear"
  | "provocativo"
  | "enamorado"
  | "salvada-epica";

export interface ModeCopy {
  id: TabMode;
  label: string;
  /** Section title above the upload zone. */
  title: string;
  subtitle: string;
  dropTitle: string;
  dropHint: string;
}

export const MODE_COPY: Record<TabMode, ModeCopy> = {
  chat: {
    id: "chat",
    label: "Chat",
    title: "Imagen de la conversación",
    subtitle: "Sube o pega una captura de tu chat. Tú vas a la derecha.",
    dropTitle: "Sube tu captura",
    dropHint: "Elige una foto de tu galería o arrástrala aquí",
  },
  story: {
    id: "story",
    label: "Insta Story",
    title: "Imagen de la historia",
    subtitle: "Sube o pega la historia que quieres responder.",
    dropTitle: "Sube la historia",
    dropHint: "Elige una foto de tu galería o arrástrala aquí",
  },
};

export const MODE_ORDER: TabMode[] = ["chat", "story"];

export interface ResponseStyle {
  id: StyleId;
  emoji: string;
  label: string;
  tagline: string;
  /** Complete class strings so Tailwind can detect them statically. */
  cardClass: string;
  selectedClass: string;
  checkClass: string;
  /** Short guide injected into the prompt. */
  prompt: string;
}

export const RESPONSE_STYLES: ResponseStyle[] = [
  {
    id: "gracioso",
    emoji: "😎",
    label: "Gracioso",
    tagline: "Humor ligero y natural",
    cardClass:
      "border-amber-100/90 bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-100",
    selectedClass:
      "ring-2 ring-amber-400/80 shadow-[0_14px_28px_-18px_rgba(245,158,11,0.9)]",
    checkClass: "bg-amber-400 text-amber-950",
    prompt:
      "Humor ligero y juguetón. Busca sacar una sonrisa con un comentario ingenioso, absurdo o con un giro inesperado, sin burlarte de la otra persona.",
  },
  {
    id: "coquetear",
    emoji: "😘",
    label: "Coquetear",
    tagline: "Chispa sutil y directa",
    cardClass:
      "border-rose-100/90 bg-gradient-to-br from-rose-50 via-pink-50 to-pink-100",
    selectedClass:
      "ring-2 ring-rose-400/80 shadow-[0_14px_28px_-18px_rgba(244,63,94,0.75)]",
    checkClass: "bg-rose-400 text-rose-950",
    prompt:
      "Coqueteo sutil y cálido. Demuestra interés con seguridad, un elogio concreto o una insinuación suave. Nada de rogar ni de piropos gastados.",
  },
  {
    id: "provocativo",
    emoji: "🔥",
    label: "Provocativo",
    tagline: "Sube la tensión sin pasarse",
    cardClass:
      "border-orange-100/90 bg-gradient-to-br from-orange-50 via-red-50 to-rose-100",
    selectedClass:
      "ring-2 ring-orange-400/80 shadow-[0_14px_28px_-18px_rgba(249,115,22,0.8)]",
    checkClass: "bg-orange-400 text-orange-950",
    prompt:
      "Atrevido, con chispa y doble sentido. Sube la tensión con clase, sin ser vulgar, agresivo ni irrespetuoso. Que se sienta el desafío.",
  },
  {
    id: "enamorado",
    emoji: "😍",
    label: "Enamorado",
    tagline: "Tierno, sincero y romántico",
    cardClass:
      "border-fuchsia-100/90 bg-gradient-to-br from-fuchsia-50 via-purple-50 to-violet-100",
    selectedClass:
      "ring-2 ring-fuchsia-400/80 shadow-[0_14px_28px_-18px_rgba(217,70,239,0.75)]",
    checkClass: "bg-fuchsia-400 text-fuchsia-950",
    prompt:
      "Tierno y romántico, pero sin cursilería. Muestra cariño genuino, admiración o ganas de compartir un plan. Que se sienta sincero, no de telenovela.",
  },
  {
    id: "salvada-epica",
    emoji: "🦸",
    label: "Salvada Épica",
    tagline: "Rescata el chat con seguridad",
    cardClass:
      "border-sky-100/90 bg-gradient-to-br from-sky-50 via-indigo-50 to-violet-100",
    selectedClass:
      "ring-2 ring-sky-400/80 shadow-[0_14px_28px_-18px_rgba(56,189,248,0.8)]",
    checkClass: "bg-sky-400 text-sky-950",
    prompt:
      "Ingenioso y oportuno para rescatar una conversación que se enfrió o quedó en visto. Reabre el chat con naturalidad, seguridad y una excusa creíble o un tema nuevo con gancho.",
  },
];

export const STYLE_IDS: StyleId[] = RESPONSE_STYLES.map((style) => style.id);

export function isStyleId(value: unknown): value is StyleId {
  return typeof value === "string" && STYLE_IDS.includes(value as StyleId);
}

export function isTabMode(value: unknown): value is TabMode {
  return value === "chat" || value === "story";
}

export function getStyle(id: StyleId): ResponseStyle {
  return RESPONSE_STYLES.find((style) => style.id === id) ?? RESPONSE_STYLES[0];
}
