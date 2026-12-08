# RizzlyAI

Sube una captura de tu chat o de una historia de Instagram, elige un tono y recibe **3 respuestas listas para copiar**. Gratis, sin registro y sin paywall.

**Demo en vivo:** https://rizzly-ai.edson-quispe15.workers.dev

## Qué incluye

- Pestañas **Chat** e **Insta Story** con títulos y ayudas propias.
- Carga de imagen con selector de galería, drag & drop y pegado con `Ctrl/Cmd + V`.
- Compresión en el navegador: máximo **1024 px** en el lado mayor y **WebP/JPEG al 80%**.
- Vista previa con dimensiones, peso y botones para cambiar o quitar la imagen.
- 5 tonos: 😎 Gracioso, 😘 Coquetear, 🔥 Provocativo, 😍 Enamorado y 🦸 Salvada Épica.
- 3 tarjetas de resultado con botón **Copiar**, feedback **¡Copiado!** y una línea de intención.
- Interfaz mobile-first de 360 px a escritorio, botones táctiles de al menos 48 px.
- **PWA instalable** en Android e iOS con manifest, iconos y service worker.
- Errores amigables y genéricos: el proveedor de IA nunca aparece en la interfaz.

## Stack

- **Next.js 16.5.1** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS 4**
- **`@google/genai`** (build web, compatible con Workers)
- **OpenNext Cloudflare + Wrangler** para desplegar en Cloudflare Workers

## Requisitos

- Node.js **22.12 o superior** (lo requiere Wrangler 4).
- Una clave de Google AI Studio.

## Desarrollo local

```bash
npm install
```

Crea `.env.local` a partir de `.env.local.example` y coloca tu clave:

```bash
# Windows
copy .env.local.example .env.local

# macOS / Linux
cp .env.local.example .env.local
```

```env
GEMINI_API_KEY=tu_clave_aqui
```

Después:

```bash
npm run dev
```

Abre `http://localhost:3000`.

### Modelos

Los valores por defecto son:

| Uso | Modelo |
| --- | --- |
| Principal | `gemini-3.5-flash` |
| Fallback | `gemini-3.5-flash-lite` |
| Último recurso | `gemini-3.6-flash` |

`gemini-2.5-flash` ya no está disponible para claves nuevas aunque siga apareciendo en el listado de la API. Si tu cuenta todavía lo tiene habilitado, puedes forzarlo con variables de entorno:

```env
GEMINI_MODEL=gemini-3.5-flash
GEMINI_FALLBACK_MODEL=gemini-3.5-flash-lite
```

El servidor reintenta automáticamente ante `404`, `429`, `5xx`, saturación o timeout. Los errores reales se imprimen en la terminal del servidor; el navegador solo recibe mensajes genéricos.

## API

`POST /api/generate`

```json
{
  "imageBase64": "data:image/webp;base64,...",
  "mimeType": "image/webp",
  "mode": "chat",
  "style": "gracioso"
}
```

Respuesta:

```json
{
  "suggestions": [
    { "reply": "Mensaje listo para enviar", "tip": "Intención en una línea" }
  ]
}
```

- `mode`: `chat` o `story`.
- `style`: `gracioso`, `coquetear`, `provocativo`, `enamorado` o `salvada-epica`.
- Siempre devuelve exactamente 3 sugerencias o un error en español.
- Acepta Base64 puro o data URL; si viene data URL, usa el MIME declarado dentro de ella.

El endpoint usa `runtime = "nodejs"` porque Next 16 deprecó el runtime `edge`. OpenNext ejecuta el Worker en la red global de Cloudflare de todos modos, y el SDK se importa desde `@google/genai/web` para no depender de APIs exclusivas de Node.

## Despliegue en Cloudflare Workers

`@cloudflare/next-on-pages` (Cloudflare Pages) está **deprecado** y solo admite Next.js ≤ 15.5.2, por lo que no es compatible con este proyecto. La ruta soportada para Next 16 es **Cloudflare Workers** con OpenNext.

```bash
# 1. Construir el Worker
npm run cf:build

# 2. Probarlo en local (http://localhost:8787)
npm run cf:preview

# 3. Configurar el secreto de producción
npx wrangler secret put GEMINI_API_KEY

# 4. Desplegar
npm run cf:deploy
```

Para `cf:preview`, Wrangler lee la clave desde `.dev.vars` (ignorado por Git). Usa `.dev.vars.example` como plantilla:

```env
GEMINI_API_KEY=tu_clave_aqui
```

Archivos de configuración:

- `open-next.config.ts`: configuración del adaptador.
- `wrangler.jsonc`: nombre del Worker, assets y `nodejs_compat`.

> OpenNext funciona en Windows, pero avisa que puede tener fallos. Para un build de producción reproducible se recomienda Linux, WSL o CI.

## PWA

- `public/manifest.json`: nombre, colores, iconos y `display: standalone`.
- `public/icons/`: iconos 192, 512, maskable y Apple Touch.
- `public/sw.js`: cachea el shell y los assets estáticos; nunca cachea `/api`.
- El service worker se registra solo en producción (`components/pwa-register.tsx`).

En Android aparecerá la opción **Instalar aplicación**. En iOS: **Compartir → Añadir a pantalla de inicio**.

## Scripts

| Script | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de Next.js |
| `npm run start` | Servidor de producción local |
| `npm run typecheck` | Verificación de TypeScript |
| `npm run cf:build` | Build + adaptación para Cloudflare Workers |
| `npm run cf:preview` | Vista previa del Worker con Wrangler |
| `npm run cf:deploy` | Despliegue a Cloudflare Workers |

## Estructura

```
app/
  api/generate/route.ts   Validación, modelos y fallback
  globals.css             Tema, fondo y animaciones
  layout.tsx              Metadata y PWA
  page.tsx                Página principal
components/
  generator.tsx           Estado y flujo principal
  image-dropzone.tsx      Carga, preview y compresión
  mode-grid.tsx           Tonos de respuesta
  results.tsx             Resultados y copiado
  tab-pill.tsx            Chat / Insta Story
lib/
  rrizzly.ts              Modos, estilos y textos
  prompts.ts              System prompt y responseSchema
  compress-image.ts       Compresión en canvas
public/
  manifest.json
  sw.js
  icons/
```

## Privacidad

La imagen se comprime en el dispositivo y se envía directamente al modelo para generar las respuestas. El servidor no la guarda ni la escribe en disco.

## Notas

- No subas `.env.local` ni `.dev.vars` a Git.
- La app no incluye login, base de datos ni muros de pago.
- Si el proveedor está saturado, la interfaz muestra un mensaje amigable y puedes reintentar.
