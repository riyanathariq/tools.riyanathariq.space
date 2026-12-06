import type { CategoryDict } from "@/i18n/types";

const pdf = {
  tools: {
    "pdf-merge": {
      name: "PDF Merge",
      description: "Combine multiple PDFs into one file in your browser.",
      info: "Upload two or more PDFs, reorder them, then merge. Processing stays in your browser — files are not uploaded to a server.",
      keywords: ["pdf","merge","combine","join","document"],
      ui: {
        files: "Files",
        run: "Merge & download",
        notesTitle: "Notes",
        notes: [
          "The order in the list is the order in the merged file.",
          "Encrypted PDFs may fail unless the viewer can ignore encryption.",
          "Everything runs in your browser. Nothing is uploaded.",
        ],
        errors: {
          needTwo: "Add at least two PDFs to merge.",
          failed: "Merge failed.",
        },
      },
    },
    "pdf-split": {
      name: "PDF Split",
      description: "Extract page ranges or split every page into separate PDFs.",
      info: "Upload a PDF and extract a page range (e.g. 1-3,5,8-10) or export every page as its own file (ZIP). Local-only processing.",
      keywords: ["pdf","split","extract","pages","document"],
      ui: {
        source: "Source",
        pageCount: "{n} pages",
        range: "Page range",
        extract: "Extract range",
        splitEvery: "Split every page (ZIP)",
        examplesTitle: "Examples",
        examples: [
          "1-5 → pages 1 through 5",
          "1,3,7 → pages 1, 3, and 7",
          "2-4,8-10 → ranges combined",
        ],
        errors: {
          read: "Couldn't read this PDF.",
          noPages: "No valid pages in this range.",
          failed: "Split failed.",
        },
      },
    },
    "pdf-organize": {
      name: "PDF Organize",
      description: "Reorder, rotate, or delete PDF pages with a visual page list.",
      info: "Reorder pages, rotate 90°, or remove pages, then download the result. Thumbnails render locally via PDF.js.",
      keywords: ["pdf","rotate","reorder","delete","pages","organize"],
      ui: {
        pages: "Pages",
        rendering: "Rendering thumbnails…",
        pageAlt: "Page {n}",
        moveEarlier: "Move earlier",
        moveLater: "Move later",
        rotate: "Rotate",
        deletePage: "Delete page",
        errors: {
          load: "Couldn't load this PDF.",
          noPages: "Keep at least one page.",
          failed: "Organizing failed.",
        },
      },
    },
    "images-to-pdf": {
      name: "Images to PDF",
      description: "Turn JPG/PNG/WebP images into a single PDF.",
      info: "Drop images, reorder, pick page size/orientation, export one PDF. All conversion happens in the browser.",
      keywords: ["pdf","image","jpg","png","webp","scan","document"],
      ui: {
        images: "Images",
        options: "Options",
        pageSize: "Page size",
        fit: "Fit to image",
        landscape: "Landscape (A4 / Letter)",
        run: "Build PDF",
        errors: {
          needOne: "Add at least one image.",
          failed: "Conversion failed.",
        },
      },
    },
    "pdf-to-images": {
      name: "PDF to Images",
      description: "Render PDF pages to PNG or JPEG and download as a ZIP.",
      info: "Renders each page to an image at 1×–3× scale. Download a single page or a ZIP of all pages. Large PDFs can be memory-heavy.",
      keywords: ["pdf","png","jpeg","export","render","document"],
      ui: {
        source: "Source",
        export: "Export",
        format: "Format",
        scale: "Scale ({n}×)",
        run: "Render & download",
        errors: {
          failed: "Rendering failed.",
        },
      },
    },
    "pdf-compress": {
      name: "PDF Compress",
      description: "Light client-side compression by re-encoding page images.",
      info: "Re-renders pages and re-embeds as JPEG at a chosen quality. Good for scans/photos; text-heavy vector PDFs may not shrink much. Not Ghostscript-level compression.",
      keywords: ["pdf","compress","optimize","shrink","document"],
      ui: {
        source: "Source",
        quality: "Quality",
        presets: {
          light: "Light",
          medium: "Medium",
          strong: "Strong",
        },
        hint: "Re-renders each page as JPEG. Best for photo or scan PDFs. Text-only PDFs may not shrink much, and can even grow.",
        run: "Compress & download",
        errors: {
          failed: "Compression failed.",
        },
      },
    },
  },
  presets: {},
} satisfies CategoryDict;

export default pdf;
