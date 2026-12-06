import type en from "@/i18n/en/tools/data";
import type { Shape } from "@/i18n/types";

const data: Shape<typeof en> = {
  tools: {
    "json-prettier": {
      name: "JSON Prettier",
      description: "Rapikan, minify, validasi, dan urutkan key JSON.",
      info: "Rapikan, minify, atau urutkan key objek secara rekursif. JSON yang tidak valid menampilkan parse error, jadi perbaiki sintaksnya dulu sebelum memformat.",
      keywords: ["json","pretty","format","rapikan json","format json","validasi json","minify"],
      ui: {
        modes: {
          pretty: "Rapikan",
          minify: "Minify",
          sort: "Urutkan key",
        },
        invalid: "JSON tidak valid.",
      },
    },
    "json-path": {
      name: "JSON Path",
      description: "Ambil data dari JSON dengan ekspresi path sederhana.",
      info: "Query path ringan (notasi titik/kurung siku). Ini bukan implementasi penuh JSONPath RFC, jadi pakai ekspresi yang sederhana saja.",
      keywords: ["jsonpath","query","cari di json","ambil nilai json"],
      ui: {
        path: "Path",
        queryFailed: "Query gagal.",
        expectedArray: "Di {seg} seharusnya ada array.",
        expectedObject: "Di .{seg} seharusnya ada objek.",
      },
    },
    "yaml-json": {
      name: "YAML ↔ JSON",
      description: "Konversi YAML ke JSON dan sebaliknya.",
      info: "Konversi dua arah dengan js-yaml. Tag atau anchor YAML yang rumit mungkin tidak kembali persis sama.",
      keywords: ["yaml","yml","json","konversi yaml","yaml ke json","json ke yaml"],
      ui: {
        failed: "Konversi gagal. Periksa lagi format input-nya.",
      },
    },
  },
  presets: {},
};

export default data;
