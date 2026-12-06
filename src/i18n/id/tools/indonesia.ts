import type en from "@/i18n/en/tools/indonesia";
import type { Shape } from "@/i18n/types";

/** Dibaca ResultCard (src/tools/indonesia/_shared.tsx), yang dipakai Explorer dan Lookup. */
const result = {
  selectRegion: "Pilih wilayah",
  postal: "Kode pos:",
  copyKode: "Salin kode",
  copyPath: "Salin path",
  copyJson: "Salin JSON",
  copyApiUrl: "Salin URL API",
  copied: "{label} disalin",
  labels: {
    kode: "Kode",
    path: "Path",
    apiUrl: "URL API",
  },
};

const indonesia: Shape<typeof en> = {
  tools: {
    "wilayah-explorer": {
      name: "Penjelajah Wilayah",
      description: "Dropdown yang bisa dicari untuk Prov → Kab/Kota → Kec → Desa. Mulai dari Kab, level di atasnya terkunci otomatis.",
      info: "Tiap level berupa combobox dengan kolom pencarian di dalam dropdown. Pilih Kab/Kota dulu, Provinsi langsung terkunci dari province_id. Kecamatan dan desa dimuat sesuai induk yang dipilih. Salin kode, path, JSON, atau URL API.",
      keywords: ["wilayah","indonesia","provinsi","kabupaten","kota","kecamatan","desa","kelurahan","kode wilayah","alamat","dropdown","daftar provinsi","data wilayah","explorer"],
      ui: {
        cascade: {
          title: "Bertingkat",
          intro: "Cari langsung di dalam tiap dropdown. Mulai dari Kabupaten/Kota, Provinsi otomatis terkunci dari {field}.",
          source: "Data dari {source}. Lihat {docs} untuk integrasi.",
          docsLink: "dokumentasi API",
        },
        levels: {
          province: "Provinsi",
          regency: "Kabupaten / Kota",
          district: "Kecamatan",
          village: "Desa / Kelurahan",
        },
        placeholders: {
          province: "Pilih atau cari provinsi",
          regency: "Pilih kabupaten/kota",
          regencyAny: "Cari kabupaten/kota mana saja (provinsi ikut terkunci)",
          district: "Pilih atau cari kecamatan",
          village: "Pilih atau cari desa/kelurahan",
          pickRegency: "Pilih kabupaten/kota dulu",
          pickDistrict: "Pilih kecamatan dulu",
        },
        empty: {
          regency: "Tidak ada kabupaten/kota",
          regencyAll: "Buka untuk memuat semua kabupaten/kota…",
          district: "Tidak ada kecamatan",
          village: "Tidak ada desa/kelurahan",
        },
        combo: {
          search: "Cari {label}…",
          loading: "Memuat…",
          noOptions: "Belum ada pilihan",
          noMatches: "Tidak ada yang cocok",
          opensUp: "membuka ke atas",
          locked: "terkunci",
          clear: "Hapus {label}",
        },
        selection: {
          title: "Pilihan",
          current: "Pilihan saat ini",
        },
        result,
        errors: {
          provinces: "Gagal memuat provinsi",
          regencies: "Gagal memuat kabupaten/kota",
          districts: "Gagal memuat kecamatan",
          villages: "Gagal memuat desa/kelurahan",
        },
      },
    },
    "wilayah-lookup": {
      name: "Cek Kode Wilayah",
      description: "Uraikan kode wilayah (2/4/6/10 digit) menjadi hierarki lengkapnya.",
      info: "Tempel kode 2 digit (provinsi), 4 digit (kab/kota), 6 digit (kecamatan), atau 10 digit (desa). Hanya file JSON statis yang dibutuhkan yang diambil. Kode pos muncul kalau kodenya sampai level desa.",
      keywords: ["wilayah","kode","lookup","indonesia","postal","bps","kemendagri","kode wilayah","cek kode wilayah","kode pos","kode desa","kode kecamatan"],
      ui: {
        input: {
          title: "Kode",
          label: "Kode wilayah",
          placeholder: "contoh: 32 · 3201 · 320101 · 3201012002",
          hint: "Bisa 2 (provinsi), 4 (kabupaten/kota), 6 (kecamatan), atau 10 (desa/kelurahan) digit.",
          resolve: "Cari",
        },
        output: {
          title: "Hasil",
          level: "Tingkat: {level}",
          empty: "Tempel kode wilayah lalu tekan Cari. Hierarkinya diambil seperlunya dari API statis.",
        },
        levels: {
          province: "Provinsi",
          regency: "Kabupaten/Kota",
          district: "Kecamatan",
          village: "Desa/Kelurahan",
        },
        result,
        errors: {
          empty: "Masukkan kode wilayah dulu.",
          invalid: "Kode wilayah harus 2 (provinsi), 4 (kabupaten/kota), 6 (kecamatan), atau 10 (desa/kelurahan) digit.",
          failed: "Pencarian gagal",
        },
      },
    },
    "wilayah-api": {
      name: "Dokumentasi API Wilayah",
      description: "Dokumentasi integrasi API JSON publik wilayah-indonesia.",
      info: "Berisi endpoint GitHub Pages (provinsi sampai desa), penyusun path, contoh curl/fetch, dan contoh payload. API yang sama dipakai Explorer dan Lookup, tanpa backend privat.",
      keywords: ["wilayah","api","docs","integration","curl","fetch","cors","indonesia","api wilayah","api provinsi","api kode pos","dokumentasi","integrasi"],
      ui: {
        contract: {
          title: "Kontrak",
          base: "API JSON statis publik, tanpa key. Base URL: {base}",
          cors: "CORS: {header}",
          source: "Sumber CSV → build → GitHub Pages lewat {repo}",
          kodeLengths: "Panjang kode wilayah: {p} provinsi · {k} kab/kota · {c} kecamatan · {d} desa/kelurahan",
        },
        builder: {
          title: "Penyusun path",
          hint: "ID di atas langsung mengubah URL endpoint di bawah. Nilai bawaannya: Jawa Barat → Kab. Bogor → Cibinong.",
        },
        endpoints: {
          copyUrl: "Salin URL",
          copyCurl: "Salin curl",
          copyFetch: "Salin fetch",
          copied: "{label} disalin",
        },
        pattern: {
          title: "Pola integrasi bertingkat",
        },
      },
    },
  },
  presets: {},
};

export default indonesia;
