import type en from "@/i18n/en/tools/text";
import type { Shape } from "@/i18n/types";

const text: Shape<typeof en> = {
  tools: {
    "text-diff": {
      name: "Bandingkan Teks",
      description: "Bandingkan dua teks berdampingan dengan sorotan per kata.",
      info: "Membandingkan teks kiri dan kanan dengan sorotan per kata. Ada opsi untuk mengabaikan spasi atau huruf besar/kecil. Semuanya berjalan di browser memakai library diff.",
      keywords: ["diff","compare","bandingkan teks","beda teks","perbandingan teks","cek perbedaan"],
      ui: {
        ignoreWhitespace: "Abaikan spasi",
        ignoreCase: "Abaikan huruf besar/kecil",
        swap: "Tukar",
        sample: "Contoh teks",
        left: "Kiri",
        right: "Kanan",
        leftPlaceholder: "Teks asli…",
        rightPlaceholder: "Teks yang diubah…",
        diffLeft: "Diff — kiri (dihapus)",
        diffRight: "Diff — kanan (ditambah)",
      },
    },
    "text-case": {
      name: "Ubah Case Teks",
      description: "Ubah teks ke camelCase, snake_case, kebab-case, dan lainnya.",
      info: "Mengubah identifier antar format case yang umum. Input berisi beberapa kata dipisah di karakter non-alfanumerik; hasilnya mungkin perlu dirapikan manual untuk akronim.",
      keywords: ["case","camel","snake","kebab","camelcase","ubah huruf","huruf besar","huruf kecil"],
      ui: {
        modes: {
          camel: "Camel",
          pascal: "Pascal",
          snake: "Snake",
          kebab: "Kebab",
          upper: "Huruf besar",
          lower: "Huruf kecil",
          title: "Judul",
        },
      },
    },
    "text-toolkit": {
      name: "Olah Teks",
      description: "Hitung statistik, filter, urutkan, dan rapikan baris teks di satu tempat.",
      info: "Empat mode: statistik karakter/kata/baris/byte; filter baris yang memuat atau tidak memuat teks tertentu; urutkan secara alfabetis atau numerik dengan opsi unik; rapikan dengan trim, gabung spasi, dan hapus duplikat. Semuanya berjalan di browser.",
      keywords: ["count","words","filter","grep","sort","trim","format","hitung kata","hitung karakter","urutkan baris","hapus duplikat"],
      ui: {
        tabs: {
          stats: "Statistik",
          filter: "Filter",
          sort: "Urutkan",
          format: "Format",
        },
        inputPlaceholder: "Tempel teks…",
        statistics: "Statistik",
        stats: {
          chars: "Karakter",
          words: "Kata",
          lines: "Baris",
          bytes: "Byte",
        },
        filter: {
          patternPlaceholder: "Teks yang dicari…",
          include: "Memuat",
          exclude: "Tidak memuat",
          caseInsensitive: "Abaikan huruf besar/kecil",
        },
        sort: {
          lines: "Baris",
          sortedLines: "Baris terurut",
          asc: "Naik",
          desc: "Turun",
          numeric: "Numerik",
          unique: "Unik",
          sample: "Contoh baris",
        },
        format: {
          trim: "Trim",
          collapse: "Gabung spasi",
          dedupe: "Hapus duplikat",
        },
      },
    },
    "lorem-ipsum": {
      name: "Lorem Ipsum",
      description: "Buat paragraf placeholder dengan panjang yang bervariasi.",
      info: "Membuat paragraf placeholder ala bahasa Latin. Atur jumlah paragraf serta jumlah kata minimal dan maksimal supaya panjangnya bervariasi, tidak sama persis.",
      keywords: ["lorem","placeholder","lorem ipsum","teks dummy","teks contoh"],
      ui: {
        paragraphs: "Paragraf",
        minWords: "Min. kata",
        maxWords: "Maks. kata",
        regenerate: "Buat ulang",
      },
    },
    "markdown-preview": {
      name: "Pratinjau Markdown",
      description: "Tulis Markdown dan lihat hasil HTML-nya langsung di browser.",
      info: "Pratinjau Markdown GFM dengan tabel, fenced code, dan syntax highlighting (Highlight.js). Berjalan di browser dengan pembersihan script sederhana, bukan sanitizer lengkap untuk konten yang tidak tepercaya.",
      keywords: ["markdown","md","preview","pratinjau markdown","editor markdown"],
      ui: {
        preview: "Pratinjau",
        placeholder: "Tulis Markdown…",
        empty: "Pratinjau muncul di sini…",
      },
    },
  },
  presets: {},
};

export default text;
