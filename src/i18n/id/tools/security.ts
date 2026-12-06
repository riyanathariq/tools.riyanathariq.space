import type en from "@/i18n/en/tools/security";
import type { Shape } from "@/i18n/types";

const security: Shape<typeof en> = {
  tools: {
    "hashing": {
      name: "Hashing",
      description: "Hash teks dengan SHA-256/384/512 (Web Crypto).",
      info: "Hash dibuat dengan Web Crypto API (SHA-256/384/512). Output bisa hex atau Base64. MD5 tidak tersedia di Web Crypto dan dihitung terpisah; untuk pekerjaan baru, pakai SHA.",
      keywords: ["hash","sha","md5","checksum","buat hash","hash teks"],
      ui: {
        md5Legacy: "MD5 (lama)",
        errors: {
          failed: "Gagal membuat hash.",
        },
      },
    },
    "hmac": {
      name: "HMAC",
      description: "Hitung tanda tangan HMAC dengan secret key.",
      info: "Menghitung HMAC-SHA dari secret dan pesan kamu sepenuhnya di browser. Sebaiknya pakai secret acak yang panjang. Output hex atau Base64.",
      keywords: ["hmac","signature","tanda tangan","secret key","webhook signature"],
      ui: {
        secretKey: "Secret key",
        secretKeyPlaceholder: "Masukkan secret key…",
        message: "Pesan",
        errors: {
          failed: "Gagal menghitung HMAC.",
        },
      },
    },
    "key-generator": {
      name: "Pembuat Kunci",
      description: "Buat kunci RSA, ECDSA, atau Ed25519 di browser kamu.",
      info: "Membuat private key PKCS#8 dan public key SPKI dalam format PEM lewat Web Crypto. RSA mendukung 2048/4096 (RSA-OAEP). Ed25519 di sini berformat PEM, bukan format authorized_keys OpenSSH. Untuk secret production, lebih baik pakai OpenSSL di komputer sendiri.",
      keywords: ["ssh","pem","rsa","ed25519","ecdsa","buat kunci","generate key","public key","private key"],
      ui: {
        localNote:
          "Kunci dibuat di browser kamu dan tidak pernah keluar dari perangkat ini. Jangan pakai kunci buatan browser untuk secret production tanpa pemeriksaan yang layak.",
        bits: "{n}-bit",
        generate: "Buat kunci",
        generating: "Membuat…",
        publicKey: "Public key (SPKI)",
        privateKey: "Private key (PKCS#8)",
        publicPlaceholder: "Public PEM muncul di sini…",
        privatePlaceholder: "Private PEM muncul di sini…",
        errors: {
          failed: "Gagal membuat kunci. Browser ini mungkin belum mendukung algoritma tersebut.",
        },
      },
    },
    "password-generator": {
      name: "Pembuat Password",
      description: "Buat password acak yang kuat.",
      info: "Memakai crypto.getRandomValues. Atur jenis karakter dan bisa mengecualikan karakter yang mirip (0/O, 1/l/I). Pengukur kekuatan hanya perkiraan.",
      keywords: ["password","random","buat password","password acak","kata sandi","generator password"],
      ui: {
        length: "Panjang",
        charsets: {
          lowercase: "Huruf kecil",
          uppercase: "Huruf besar",
          digits: "Angka",
          symbols: "Simbol",
        },
        excludeAmbiguous: "Tanpa karakter mirip (0O1lI)",
        regenerate: "Buat ulang",
        password: "Password",
        strength: "Kekuatan",
        levels: {
          weak: "Lemah",
          fair: "Cukup",
          good: "Bagus",
          strong: "Kuat",
        },
      },
    },
    "password-hash": {
      name: "Hash Password",
      description: "Buat dan verifikasi hash password dengan bcrypt di browser kamu.",
      info: "bcrypt di sisi klien lewat bcryptjs (cost 4–12). Berguna untuk demo dan pengecekan lokal; di production, pakai pengaturan KDF yang tepat dan pengelolaan secret yang benar.",
      keywords: ["bcrypt","hash","password","hash password","cek password","verifikasi bcrypt"],
      ui: {
        localNote:
          "Hanya di sisi klien: password dan hash tidak pernah keluar dari browser kamu. Jangan dipakai untuk menyimpan kredensial production tanpa review keamanan yang layak.",
        tabs: {
          generate: "Buat",
          verify: "Verifikasi",
        },
        cost: "Cost (rounds)",
        password: "Password",
        passwordPlaceholder: "Masukkan password yang mau di-hash…",
        verifyPlaceholder: "Password yang mau diverifikasi…",
        hash: "Hash bcrypt",
        hashPlaceholder: "Hash muncul di sini…",
        generate: "Buat hash",
        hashing: "Membuat hash…",
        verify: "Verifikasi",
        verifying: "Memverifikasi…",
        match: "Password cocok dengan hash.",
        noMatch: "Password tidak cocok dengan hash.",
        errors: {
          hashFailed: "Gagal membuat hash.",
          verifyFailed: "Verifikasi gagal. Pastikan hash-nya hash bcrypt yang valid.",
        },
      },
    },
  },
  presets: {},
};

export default security;
