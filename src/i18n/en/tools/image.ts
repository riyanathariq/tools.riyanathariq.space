import type { CategoryDict } from "@/i18n/types";

const image = {
  tools: {
    "image-converter": {
      name: "Image Converter",
      description: "Convert, resize, or generate favicon PNGs in your browser.",
      info: "Convert tab: upload/drop an image, optionally resize, export PNG/JPEG/WebP via canvas. Favicon tab: export common sizes (16–180) as PNG. Processing stays local; very large images may be memory-heavy.",
      keywords: ["image","png","jpeg","webp","favicon","icon"],
      ui: {
        format: "Output format",
        maxWidthHint: "Wider images shrink to this width. 0 keeps the original size.",
        converting: "Converting…",
        downloadAs: "Download {format}",
        convertAll: "Convert {n} images to {format}",
        tabs: {
          convert: "Convert",
          favicon: "Favicon",
        },
        file: "File:",
        quality: "Quality",
        maxWidth: "Max width",
        downloadConverted: "Download converted",
        preview: "Preview",
        generating: "Generating…",
        generatePreviews: "Generate previews",
        downloadAll: "Download all sizes",
        sourcePreview: "Source preview",
        sourceAlt: "Source image",
        faviconSizes: "Favicon sizes",
        errors: {
          unsupported: "This browser can't create {format} files. Pick another format.",
          convert: "Couldn't convert “{name}”. The file may be damaged or in a format the browser can't read.",
          read: "Couldn't read this file. Try another image.",
          load: "Couldn't load this image. The file may be damaged or in an unsupported format.",
          canvas: "Your browser doesn't support canvas, which this tool needs.",
          png: "PNG conversion failed.",
          favicon: "Favicon generation failed.",
          download: "Download failed.",
        },
      },
    },
    "ascii-art": {
      name: "ASCII Art",
      description: "Render text as FIGlet-style ASCII art.",
      info: "Renders banner text with a curated set of FIGlet fonts. Very long input may produce huge output — keep phrases short.",
      keywords: ["ascii","art","banner","figlet"],
      ui: {
        font: "Font",
        fontPreview: "Font preview (Aa)",
        text: "Text",
        placeholder: "Type text…",
        output: "ASCII output",
      },
    },
  },
  presets: {
    "jpg-to-png": {
      name: "JPG to PNG",
      description: "Convert JPG photos to lossless PNG in your browser, one file or a whole batch.",
      keywords: ["jpg to png", "jpeg to png", "convert jpg"],
    },
    "png-to-webp": {
      name: "PNG to WebP",
      description: "Turn PNG images into much smaller WebP files with adjustable quality.",
      keywords: ["png to webp", "convert png", "compress png"],
    },
    "webp-to-jpg": {
      name: "WebP to JPG",
      description: "Convert WebP images to JPG that opens everywhere, without uploading them.",
      keywords: ["webp to jpg", "webp to jpeg", "convert webp"],
    },
  },
} satisfies CategoryDict;

export default image;
