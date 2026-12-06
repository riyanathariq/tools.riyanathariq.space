import type { CategoryDict } from "@/i18n/types";

const design = {
  tools: {
    "color-picker": {
      name: "Color Picker",
      description: "HSV picker with alpha, CSS formats, eyedropper, and image sampling.",
      info: "Pick via SV plane, hue/alpha sliders, or RGB/HEX inputs. Copy rgb/rgba/hex/hex8/hsl/hsla. Chromium eyedropper samples the screen. Upload an image and hover to sample pixels (click to lock).",
      keywords: ["color","hex","rgb","hsl","eyedropper","alpha"],
      ui: {
        copyFormat: "Copy {format}",
        saturationBrightness: "Saturation and brightness",
        saturationBrightnessValue: "Saturation {s}%, brightness {v}%",
        eyedropper: "Pick from screen",
        eyedropperUnsupported: "EyeDropper isn't supported in this browser",
        hue: "Hue",
        alpha: "Alpha",
        cssColors: "CSS colors",
        sampleFromImage: "Sample from image",
        hints: {
          hover: "Hover to sample · click to lock",
          locked: "Locked. Click again to resample",
        },
      },
    },
    "svg-converter": {
      name: "SVG Converter",
      description: "Preview SVG and export PNG in your browser.",
      info: "Paste or upload SVG, preview, download SVG, or rasterize to PNG via canvas. Complex filters/fonts may differ from desktop renderers.",
      keywords: ["svg","png","vector"],
      ui: {
        source: "SVG source",
        placeholder: "Paste SVG markup…",
        loadSample: "Load sample SVG",
        pngSize: "PNG size (px)",
        downloadSvg: "Download SVG",
        downloadPng: "Download PNG",
        converting: "Converting…",
        preview: "Preview",
        previewAlt: "SVG preview",
        previewEmpty: "The SVG preview appears here",
        errors: {
          notSvg: "This doesn't look like SVG markup.",
          render: "Couldn't render this SVG. Check the markup for errors.",
          canvas: "Your browser doesn't support canvas, which this tool needs.",
          png: "PNG conversion failed.",
        },
      },
    },
  },
  presets: {},
} satisfies CategoryDict;

export default design;
