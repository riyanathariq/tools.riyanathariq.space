import { serveWorker } from "@/lib/worker-rpc";
import { fitWidth, paint, type ConvertInput, type ConvertOutput } from "@/tools/image/convert";

serveWorker<ConvertInput, ConvertOutput>(async ({ file, type, quality, maxWidth }) => {
  const bitmap = await createImageBitmap(file);
  try {
    const { width, height } = fitWidth(bitmap.width, bitmap.height, maxWidth);
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas");
    paint(ctx, bitmap, width, height, type);
    const blob = await canvas.convertToBlob({ type, quality });
    return { blob, width, height };
  } finally {
    bitmap.close();
  }
});
