export type OutputType = "image/png" | "image/jpeg" | "image/webp";

export const OUTPUT_TYPES: OutputType[] = ["image/png", "image/jpeg", "image/webp"];

export interface ConvertInput {
  file: Blob;
  type: OutputType;
  /** 0–1, used by JPEG and WebP. */
  quality: number;
  /** Shrinks wider images to this width, keeping the aspect ratio. 0 = keep size. */
  maxWidth: number;
}

export interface ConvertOutput {
  blob: Blob;
  width: number;
  height: number;
}

export const EXTENSIONS: Record<OutputType, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

/** Target size: never upscales, rounds the height. */
export function fitWidth(width: number, height: number, maxWidth: number): { width: number; height: number } {
  if (!maxWidth || width <= maxWidth) return { width, height };
  return { width: maxWidth, height: Math.max(1, Math.round((height * maxWidth) / width)) };
}

/** Percentage change from `before` to `after`, e.g. -42 for a 42% smaller file. */
export function sizeChange(before: number, after: number): number {
  if (before === 0) return 0;
  return Math.round(((after - before) / before) * 100);
}

type Ctx2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** JPEG has no alpha: paint white first so transparent areas don't turn black. */
export function paint(ctx: Ctx2D, source: CanvasImageSource, width: number, height: number, type: OutputType) {
  if (type === "image/jpeg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
  }
  ctx.drawImage(source, 0, 0, width, height);
}

/** Main-thread fallback (also handles SVG, which createImageBitmap rejects inside workers). */
export async function convertOnMainThread({ file, type, quality, maxWidth }: ConvertInput): Promise<ConvertOutput> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const { width, height } = fitWidth(img.naturalWidth, img.naturalHeight, maxWidth);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas");
    paint(ctx, img, width, height, type);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
    if (!blob) throw new Error("encode");
    return { blob, width, height };
  } finally {
    URL.revokeObjectURL(url);
  }
}
