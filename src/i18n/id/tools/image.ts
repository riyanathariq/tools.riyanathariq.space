import type en from "@/i18n/en/tools/image";
import type { Shape } from "@/i18n/types";

const image: Shape<typeof en> = {
  tools: {
    "image-converter": {
      name: "Konversi Gambar",
      description: "Ubah format, ubah ukuran, atau buat PNG favicon langsung di browser.",
      info: "Tab Konversi: unggah atau seret gambar, ubah ukurannya kalau perlu, lalu ekspor ke PNG/JPEG/WebP lewat canvas. Tab Favicon: ekspor ukuran umum (16–180) sebagai PNG. Semua diproses di perangkatmu; gambar yang sangat besar bisa memakan banyak memori.",
      keywords: ["image","gambar","konversi gambar","ubah format gambar","png","jpeg","jpg","webp","favicon","icon","ikon"],
      ui: {
        format: "Format hasil",
        maxWidthHint: "Gambar yang lebih lebar dikecilkan ke lebar ini. 0 = ukuran asli.",
        converting: "Mengonversi…",
        downloadAs: "Unduh {format}",
        convertAll: "Konversi {n} gambar ke {format}",
        tabs: {
          convert: "Konversi",
          favicon: "Favicon",
        },
        file: "File:",
        quality: "Kualitas",
        maxWidth: "Lebar maks.",
        downloadConverted: "Unduh hasil konversi",
        preview: "Pratinjau",
        generating: "Membuat…",
        generatePreviews: "Buat pratinjau",
        downloadAll: "Unduh semua ukuran",
        sourcePreview: "Pratinjau sumber",
        sourceAlt: "Gambar sumber",
        faviconSizes: "Ukuran favicon",
        errors: {
          unsupported: "Browser ini tidak bisa membuat file {format}. Pilih format lain.",
          convert: "“{name}” gagal dikonversi. File mungkin rusak atau formatnya tidak bisa dibaca browser.",
          read: "File ini tidak bisa dibaca. Coba gambar lain.",
          load: "Gambar ini tidak bisa dimuat. Mungkin file-nya rusak atau formatnya tidak didukung.",
          canvas: "Browser kamu tidak mendukung canvas, padahal tool ini membutuhkannya.",
          png: "Gagal mengonversi ke PNG.",
          favicon: "Gagal membuat favicon.",
          download: "Gagal mengunduh.",
        },
      },
    },
    "ascii-art": {
      name: "ASCII Art",
      description: "Ubah teks menjadi ASCII art bergaya FIGlet.",
      info: "Menampilkan teks banner dengan pilihan font FIGlet. Input yang sangat panjang bisa menghasilkan output raksasa, jadi pakai frasa pendek saja.",
      keywords: ["ascii","art","banner","figlet","teks banner","huruf ascii","seni ascii"],
      ui: {
        font: "Font",
        fontPreview: "Pratinjau font (Aa)",
        text: "Teks",
        placeholder: "Ketik teks…",
        output: "Output ASCII",
      },
    },
  },
  presets: {
    "jpg-to-png": {
      name: "JPG ke PNG",
      description: "Ubah foto JPG ke PNG tanpa kehilangan kualitas, satu file atau sekaligus banyak.",
      keywords: ["jpg ke png", "ubah jpg ke png", "konversi jpg", "jpg to png"],
    },
    "png-to-webp": {
      name: "PNG ke WebP",
      description: "Ubah gambar PNG jadi WebP yang jauh lebih kecil, kualitasnya bisa diatur.",
      keywords: ["png ke webp", "ubah png ke webp", "kompres png", "png to webp"],
    },
    "webp-to-jpg": {
      name: "WebP ke JPG",
      description: "Ubah gambar WebP ke JPG yang bisa dibuka di mana saja, tanpa diunggah.",
      keywords: ["webp ke jpg", "ubah webp ke jpg", "konversi webp", "webp to jpg"],
    },
  },
};

export default image;
