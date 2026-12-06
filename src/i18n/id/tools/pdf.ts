import type en from "@/i18n/en/tools/pdf";
import type { Shape } from "@/i18n/types";

const pdf: Shape<typeof en> = {
  tools: {
    "pdf-merge": {
      name: "Gabung PDF",
      description: "Gabungkan beberapa PDF menjadi satu file langsung di browser.",
      info: "Unggah dua PDF atau lebih, atur urutannya, lalu gabungkan. Semua diproses di browser kamu, file tidak diunggah ke server.",
      keywords: ["pdf","gabung pdf","satukan pdf","gabungkan pdf","merge","combine","join","document","dokumen"],
      ui: {
        files: "File",
        run: "Gabung & unduh",
        notesTitle: "Catatan",
        notes: [
          "Urutan di daftar menjadi urutan di file gabungan.",
          "PDF yang terenkripsi bisa gagal digabung.",
          "Semua berjalan di browser kamu. Tidak ada yang diunggah.",
        ],
        errors: {
          needTwo: "Tambahkan minimal dua PDF untuk digabung.",
          failed: "Gagal menggabungkan PDF.",
        },
      },
    },
    "pdf-split": {
      name: "Pisah PDF",
      description: "Ambil rentang halaman atau pisahkan tiap halaman menjadi PDF sendiri.",
      info: "Unggah PDF lalu ambil rentang halaman (misalnya 1-3,5,8-10) atau ekspor tiap halaman sebagai file terpisah (ZIP). Diproses di perangkatmu saja.",
      keywords: ["pdf","pisah pdf","pecah pdf","ambil halaman pdf","split","extract","pages","halaman","document","dokumen"],
      ui: {
        source: "Sumber",
        pageCount: "{n} halaman",
        range: "Rentang halaman",
        extract: "Ambil rentang",
        splitEvery: "Pisah tiap halaman (ZIP)",
        examplesTitle: "Contoh",
        examples: [
          "1-5 → halaman 1 sampai 5",
          "1,3,7 → halaman 1, 3, dan 7",
          "2-4,8-10 → gabungan beberapa rentang",
        ],
        errors: {
          read: "PDF ini tidak bisa dibaca.",
          noPages: "Tidak ada halaman valid di rentang ini.",
          failed: "Gagal memisahkan PDF.",
        },
      },
    },
    "pdf-organize": {
      name: "Atur Halaman PDF",
      description: "Ubah urutan, putar, atau hapus halaman PDF lewat daftar halaman visual.",
      info: "Ubah urutan halaman, putar 90°, atau hapus halaman, lalu unduh hasilnya. Thumbnail dibuat di perangkatmu dengan PDF.js.",
      keywords: ["pdf","atur pdf","putar pdf","hapus halaman pdf","urutkan halaman","rotate","reorder","delete","pages","organize"],
      ui: {
        pages: "Halaman",
        rendering: "Membuat thumbnail…",
        pageAlt: "Halaman {n}",
        moveEarlier: "Pindah ke depan",
        moveLater: "Pindah ke belakang",
        rotate: "Putar",
        deletePage: "Hapus halaman",
        errors: {
          load: "PDF ini tidak bisa dimuat.",
          noPages: "Sisakan minimal satu halaman.",
          failed: "Gagal mengatur PDF.",
        },
      },
    },
    "images-to-pdf": {
      name: "Gambar ke PDF",
      description: "Ubah gambar JPG/PNG/WebP menjadi satu PDF.",
      info: "Seret gambar, atur urutannya, pilih ukuran dan orientasi halaman, lalu ekspor jadi satu PDF. Semua konversi terjadi di browser.",
      keywords: ["pdf","gambar ke pdf","jpg ke pdf","foto ke pdf","image","jpg","png","webp","scan","document","dokumen"],
      ui: {
        images: "Gambar",
        options: "Opsi",
        pageSize: "Ukuran halaman",
        fit: "Sesuai gambar",
        landscape: "Landscape (A4 / Letter)",
        run: "Buat PDF",
        errors: {
          needOne: "Tambahkan minimal satu gambar.",
          failed: "Gagal mengonversi gambar ke PDF.",
        },
      },
    },
    "pdf-to-images": {
      name: "PDF ke Gambar",
      description: "Ubah halaman PDF menjadi PNG atau JPEG dan unduh sebagai ZIP.",
      info: "Setiap halaman diubah menjadi gambar dengan skala 1×–3×. Unduh satu halaman atau ZIP berisi semua halaman. PDF besar bisa memakan banyak memori.",
      keywords: ["pdf","pdf ke gambar","pdf ke jpg","pdf ke png","png","jpeg","jpg","export","render","document","dokumen"],
      ui: {
        source: "Sumber",
        export: "Ekspor",
        format: "Format",
        scale: "Skala ({n}×)",
        run: "Render & unduh",
        errors: {
          failed: "Gagal merender PDF.",
        },
      },
    },
    "pdf-compress": {
      name: "Kompres PDF",
      description: "Kompresi ringan di browser dengan mengenkode ulang gambar halaman.",
      info: "Halaman dirender ulang dan disimpan kembali sebagai JPEG dengan kualitas pilihanmu. Cocok untuk hasil scan dan foto; PDF yang isinya teks atau vektor mungkin tidak banyak mengecil. Tidak sekuat kompresi Ghostscript.",
      keywords: ["pdf","kompres pdf","perkecil pdf","kecilkan ukuran pdf","compress","optimize","shrink","document","dokumen"],
      ui: {
        source: "Sumber",
        quality: "Kualitas",
        presets: {
          light: "Ringan",
          medium: "Sedang",
          strong: "Kuat",
        },
        hint: "Setiap halaman dirender ulang sebagai JPEG. Paling cocok untuk PDF hasil foto atau scan. PDF yang isinya teks saja mungkin tidak banyak mengecil, bahkan bisa membesar.",
        run: "Kompres & unduh",
        errors: {
          failed: "Gagal mengompres PDF.",
        },
      },
    },
  },
  presets: {},
};

export default pdf;
