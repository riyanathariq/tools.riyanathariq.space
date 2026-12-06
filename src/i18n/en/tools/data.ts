import type { CategoryDict } from "@/i18n/types";

const data = {
  tools: {
    "json-prettier": {
      name: "JSON Prettier",
      description: "Format, minify, validate, and sort JSON keys.",
      info: "Pretty-print, minify, or sort object keys recursively. Invalid JSON shows a parse error — fix syntax before formatting.",
      keywords: ["json","pretty","format"],
      ui: {
        modes: {
          pretty: "Pretty",
          minify: "Minify",
          sort: "Sort keys",
        },
        invalid: "Invalid JSON.",
      },
    },
    "json-path": {
      name: "JSON Path",
      description: "Query JSON with simple path expressions.",
      info: "Lightweight path queries (dot/bracket). Not a full JSONPath RFC implementation — keep expressions simple.",
      keywords: ["jsonpath","query"],
      ui: {
        path: "Path",
        queryFailed: "Query failed.",
        expectedArray: "Expected an array at {seg}.",
        expectedObject: "Expected an object at .{seg}.",
      },
    },
    "yaml-json": {
      name: "YAML ↔ JSON",
      description: "Convert between YAML and JSON.",
      info: "Bidirectional convert via js-yaml. Complex YAML tags/anchors may not round-trip perfectly.",
      keywords: ["yaml","yml","json"],
      ui: {
        failed: "Conversion failed. Check the input format.",
      },
    },
  },
  presets: {},
} satisfies CategoryDict;

export default data;
