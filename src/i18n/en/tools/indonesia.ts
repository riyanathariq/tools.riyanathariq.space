import type { CategoryDict } from "@/i18n/types";

/** Read by ResultCard (src/tools/indonesia/_shared.tsx), which Explorer and Lookup both render. */
const result = {
  selectRegion: "Select a region",
  postal: "Postal code (kode pos):",
  copyKode: "Copy code",
  copyPath: "Copy path",
  copyJson: "Copy JSON",
  copyApiUrl: "Copy API URL",
  copied: "{label} copied",
  labels: {
    kode: "Code",
    path: "Path",
    apiUrl: "API URL",
  },
};

const indonesia = {
  tools: {
    "wilayah-explorer": {
      name: "Wilayah Explorer",
      description: "Searchable dropdowns for Prov → Kab/Kota → Kec → Desa. Start from Kab and the parents lock automatically.",
      info: "Each level is a combobox with search inside the dropdown. Pick Kab/Kota first and Provinsi locks from province_id. Kec/Desa load under the selected parent. Copy kode, path, JSON, or API URL.",
      keywords: ["wilayah","indonesia","provinsi","kabupaten","kecamatan","desa","kelurahan","kode wilayah","alamat","dropdown"],
      ui: {
        cascade: {
          title: "Cascade",
          intro: "Search inside each dropdown. Start from Kabupaten/Kota (regency/city) and Provinsi (province) locks from {field}.",
          source: "Data from {source}. See {docs} for integration.",
          docsLink: "API docs",
        },
        levels: {
          province: "Provinsi",
          regency: "Kabupaten / Kota",
          district: "Kecamatan",
          village: "Desa / Kelurahan",
        },
        placeholders: {
          province: "Select or search a province",
          regency: "Select a kabupaten/kota",
          regencyAny: "Search any kabupaten/kota (locks the province)",
          district: "Select or search a kecamatan (district)",
          village: "Select or search a desa/kelurahan (village)",
          pickRegency: "Pick a kabupaten/kota first",
          pickDistrict: "Pick a kecamatan first",
        },
        empty: {
          regency: "No kabupaten/kota",
          regencyAll: "Open to load every kabupaten/kota…",
          district: "No kecamatan",
          village: "No desa/kelurahan",
        },
        combo: {
          search: "Search {label}…",
          loading: "Loading…",
          noOptions: "No options yet",
          noMatches: "No matches",
          opensUp: "opens up",
          locked: "locked",
          clear: "Clear {label}",
        },
        selection: {
          title: "Selection",
          current: "Current selection",
        },
        result,
        errors: {
          provinces: "Failed to load provinces",
          regencies: "Failed to load kabupaten/kota",
          districts: "Failed to load kecamatan",
          villages: "Failed to load desa/kelurahan",
        },
      },
    },
    "wilayah-lookup": {
      name: "Wilayah Lookup",
      description: "Resolve a kode wilayah (2/4/6/10 digits) into the full hierarchy.",
      info: "Paste 2 (provinsi), 4 (kab/kota), 6 (kecamatan), or 10 (desa) digit codes. Fetches only the needed static JSON files. Postal code appears when a village is resolved.",
      keywords: ["wilayah","kode","lookup","indonesia","postal","bps","kemendagri"],
      ui: {
        input: {
          title: "Code",
          label: "Kode wilayah (region code)",
          placeholder: "e.g. 32 · 3201 · 320101 · 3201012002",
          hint: "Accepts 2 (provinsi), 4 (kabupaten/kota), 6 (kecamatan), or 10 (desa/kelurahan) digits.",
          resolve: "Resolve",
        },
        output: {
          title: "Resolved",
          level: "Level: {level}",
          empty: "Paste a kode wilayah and press Resolve. The hierarchy is fetched on demand from the static API.",
        },
        levels: {
          province: "Provinsi (province)",
          regency: "Kabupaten/Kota (regency/city)",
          district: "Kecamatan (district)",
          village: "Desa/Kelurahan (village)",
        },
        result,
        errors: {
          empty: "Enter a kode wilayah.",
          invalid: "The code must be 2 (provinsi), 4 (kabupaten/kota), 6 (kecamatan), or 10 (desa/kelurahan) digits.",
          failed: "Lookup failed",
        },
      },
    },
    "wilayah-api": {
      name: "Wilayah API Docs",
      description: "Integration docs for the public wilayah-indonesia JSON API.",
      info: "Documents the GitHub Pages endpoints (provinces → subdistrict), path builder, curl/fetch snippets, and sample payloads. Same API used by Explorer and Lookup, with no private Tools backend.",
      keywords: ["wilayah","api","docs","integration","curl","fetch","cors","indonesia"],
      ui: {
        contract: {
          title: "Contract",
          base: "Public static JSON API, no key needed. Base: {base}",
          cors: "CORS: {header}",
          source: "Source CSV → build → GitHub Pages via {repo}",
          kodeLengths: "Kode wilayah lengths: {p} provinsi (province) · {k} kab/kota (regency/city) · {c} kecamatan (district) · {d} desa/kelurahan (village)",
        },
        builder: {
          title: "Path builder",
          hint: "The IDs update the endpoint URLs below. Defaults match Jawa Barat → Kab. Bogor → Cibinong.",
        },
        endpoints: {
          copyUrl: "Copy URL",
          copyCurl: "Copy curl",
          copyFetch: "Copy fetch",
          copied: "{label} copied",
        },
        pattern: {
          title: "Cascade integration pattern",
        },
      },
    },
  },
  presets: {},
} satisfies CategoryDict;

export default indonesia;
