import type en from "@/i18n/en/tools/design";
import type { Shape } from "@/i18n/types";

const design: Shape<typeof en> = {
  tools: {
    "color-picker": {
      name: "Pemilih Warna",
      description: "Pemilih warna HSV dengan alpha, format CSS, eyedropper, dan ambil warna dari gambar.",
      info: "Pilih warna lewat bidang SV, slider hue/alpha, atau isi RGB/HEX. Salin dalam format rgb/rgba/hex/hex8/hsl/hsla. Eyedropper (khusus Chromium) mengambil warna dari layar. Unggah gambar lalu arahkan kursor untuk mengambil warna piksel (klik untuk mengunci).",
      keywords: ["color","warna","pilih warna","kode warna","color picker","hex","rgb","hsl","eyedropper","alpha"],
      ui: {
        copyFormat: "Salin {format}",
        saturationBrightness: "Saturasi dan kecerahan",
        saturationBrightnessValue: "Saturasi {s}%, kecerahan {v}%",
        eyedropper: "Ambil warna dari layar",
        eyedropperUnsupported: "Browser ini tidak mendukung EyeDropper",
        hue: "Hue",
        alpha: "Alpha",
        cssColors: "Warna CSS",
        sampleFromImage: "Ambil dari gambar",
        hints: {
          hover: "Arahkan kursor untuk mengambil warna · klik untuk mengunci",
          locked: "Terkunci. Klik lagi untuk mengambil ulang",
        },
      },
    },
    "svg-converter": {
      name: "Konversi SVG",
      description: "Pratinjau SVG dan ekspor ke PNG langsung di browser.",
      info: "Tempel atau unggah SVG, lihat pratinjaunya, unduh SVG, atau ubah ke PNG lewat canvas. Filter dan font yang rumit bisa tampil berbeda dari aplikasi desktop.",
      keywords: ["svg","png","vector","vektor","svg ke png","konversi svg"],
      ui: {
        source: "Kode SVG",
        placeholder: "Tempel markup SVG…",
        loadSample: "Muat contoh SVG",
        pngSize: "Ukuran PNG (px)",
        downloadSvg: "Unduh SVG",
        downloadPng: "Unduh PNG",
        converting: "Mengonversi…",
        preview: "Pratinjau",
        previewAlt: "Pratinjau SVG",
        previewEmpty: "Pratinjau SVG muncul di sini",
        errors: {
          notSvg: "Ini tidak terlihat seperti markup SVG.",
          render: "SVG ini tidak bisa ditampilkan. Cek apakah markup-nya ada yang salah.",
          canvas: "Browser kamu tidak mendukung canvas, padahal tool ini membutuhkannya.",
          png: "Gagal mengonversi ke PNG.",
        },
      },
    },
  },
  presets: {},
};

export default design;
