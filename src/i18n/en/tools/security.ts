import type { CategoryDict } from "@/i18n/types";

const security = {
  tools: {
    "hashing": {
      name: "Hashing",
      description: "Hash text with SHA-256/384/512 (Web Crypto).",
      info: "Hashes with the Web Crypto API (SHA-256/384/512). Output can be hex or Base64. MD5 is not part of Web Crypto, so it is computed separately and kept for legacy checks; use SHA for new work.",
      keywords: ["hash","sha","md5"],
      ui: {
        md5Legacy: "MD5 (legacy)",
        errors: {
          failed: "Hashing failed.",
        },
      },
    },
    "hmac": {
      name: "HMAC",
      description: "Compute HMAC signatures with a secret key.",
      info: "Computes HMAC-SHA using your secret and message entirely in the browser. Prefer long random secrets. Output hex or Base64.",
      keywords: ["hmac","signature"],
      ui: {
        secretKey: "Secret key",
        secretKeyPlaceholder: "Enter secret key…",
        message: "Message",
        errors: {
          failed: "HMAC failed.",
        },
      },
    },
    "key-generator": {
      name: "Key Generator",
      description: "Generate RSA, ECDSA, or Ed25519 keys in your browser.",
      info: "Generates PKCS#8 private + SPKI public PEM via Web Crypto. RSA supports 2048/4096 (RSA-OAEP). Ed25519 here is PEM, not OpenSSH authorized_keys format. Prefer OpenSSL locally for production secrets.",
      keywords: ["ssh","pem","rsa","ed25519"],
      ui: {
        localNote:
          "Keys are generated locally in your browser and never leave this device. Do not use browser-generated keys for production secrets without proper review.",
        bits: "{n}-bit",
        generate: "Generate keys",
        generating: "Generating…",
        publicKey: "Public key (SPKI)",
        privateKey: "Private key (PKCS#8)",
        publicPlaceholder: "Public PEM appears here…",
        privatePlaceholder: "Private PEM appears here…",
        errors: {
          failed: "Key generation failed.",
        },
      },
    },
    "password-generator": {
      name: "Password Generator",
      description: "Generate strong random passwords.",
      info: "Uses crypto.getRandomValues. Toggle character classes and optionally exclude ambiguous glyphs (0/O, 1/l/I). Strength meter is heuristic only.",
      keywords: ["password","random"],
      ui: {
        length: "Length",
        charsets: {
          lowercase: "Lowercase",
          uppercase: "Uppercase",
          digits: "Digits",
          symbols: "Symbols",
        },
        excludeAmbiguous: "Exclude ambiguous (0O1lI)",
        regenerate: "Regenerate",
        password: "Password",
        strength: "Strength",
        levels: {
          weak: "Weak",
          fair: "Fair",
          good: "Good",
          strong: "Strong",
        },
      },
    },
    "password-hash": {
      name: "Password Hash",
      description: "Hash and verify passwords with bcrypt in your browser.",
      info: "Client-side bcrypt via bcryptjs (cost 4–12). Useful for demos and local checks — prefer proper KDF settings and secrets management in production.",
      keywords: ["bcrypt","hash","password"],
      ui: {
        localNote:
          "Client-side only: passwords and hashes never leave your browser. Do not use it for production credential storage without a proper security review.",
        tabs: {
          generate: "Generate",
          verify: "Verify",
        },
        cost: "Cost (rounds)",
        password: "Password",
        passwordPlaceholder: "Enter a password to hash…",
        verifyPlaceholder: "Password to verify…",
        hash: "bcrypt hash",
        hashPlaceholder: "Hash appears here…",
        generate: "Generate hash",
        hashing: "Hashing…",
        verify: "Verify",
        verifying: "Verifying…",
        match: "Password matches the hash.",
        noMatch: "Password does not match the hash.",
        errors: {
          hashFailed: "Hashing failed.",
          verifyFailed: "Verification failed. Check that the hash is a valid bcrypt hash.",
        },
      },
    },
  },
  presets: {},
} satisfies CategoryDict;

export default security;
