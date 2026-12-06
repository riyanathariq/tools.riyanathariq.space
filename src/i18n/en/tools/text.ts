import type { CategoryDict } from "@/i18n/types";

const text = {
  tools: {
    "text-diff": {
      name: "Text Diff",
      description: "Side-by-side diff with word-level highlights.",
      info: "Compares left vs right with word-level highlights. Options to ignore whitespace or case. Runs entirely in-browser via the diff library.",
      keywords: ["diff","compare"],
      ui: {
        ignoreWhitespace: "Ignore whitespace",
        ignoreCase: "Ignore case",
        swap: "Swap",
        sample: "Sample texts",
        left: "Left",
        right: "Right",
        leftPlaceholder: "Original text…",
        rightPlaceholder: "Changed text…",
        diffLeft: "Diff — left (removed)",
        diffRight: "Diff — right (added)",
      },
    },
    "text-case": {
      name: "Text Case",
      description: "Convert between camel, snake, kebab, and more.",
      info: "Converts identifiers between common cases. Multi-word input is split on non-alphanumerics; results may need manual tweaks for acronyms.",
      keywords: ["case","camel","snake"],
      ui: {
        modes: {
          camel: "Camel",
          pascal: "Pascal",
          snake: "Snake",
          kebab: "Kebab",
          upper: "Upper",
          lower: "Lower",
          title: "Title",
        },
      },
    },
    "text-toolkit": {
      name: "Text Toolkit",
      description: "Stats, filter, sort, and format text lines in one place.",
      info: "Four modes: character/word/line/byte stats; include/exclude line filter; alphabetical or numeric sort with unique option; trim/collapse/dedupe formatting. Runs entirely in-browser.",
      keywords: ["count","words","filter","grep","sort","trim","format"],
      ui: {
        tabs: {
          stats: "Stats",
          filter: "Filter",
          sort: "Sort",
          format: "Format",
        },
        inputPlaceholder: "Paste text…",
        statistics: "Statistics",
        stats: {
          chars: "Characters",
          words: "Words",
          lines: "Lines",
          bytes: "Bytes",
        },
        filter: {
          patternPlaceholder: "Substring…",
          include: "Include",
          exclude: "Exclude",
          caseInsensitive: "Case-insensitive",
        },
        sort: {
          lines: "Lines",
          sortedLines: "Sorted lines",
          asc: "Asc",
          desc: "Desc",
          numeric: "Numeric",
          unique: "Unique",
          sample: "Sample lines",
        },
        format: {
          trim: "Trim",
          collapse: "Collapse spaces",
          dedupe: "Dedupe",
        },
      },
    },
    "lorem-ipsum": {
      name: "Lorem Ipsum",
      description: "Generate placeholder paragraphs with varied lengths.",
      info: "Generates placeholder Latin-ish paragraphs. Set paragraph count and min/max words so lengths vary instead of identical copies.",
      keywords: ["lorem","placeholder"],
      ui: {
        paragraphs: "Paragraphs",
        minWords: "Min words",
        maxWords: "Max words",
        regenerate: "Regenerate",
      },
    },
    "markdown-preview": {
      name: "Markdown Preview",
      description: "Edit Markdown and preview rendered HTML locally.",
      info: "GFM Markdown preview with tables, fenced code, and syntax highlighting (Highlight.js). Runs in-browser with basic script stripping — not a full sanitizer for untrusted content.",
      keywords: ["markdown","md","preview"],
      ui: {
        preview: "Preview",
        placeholder: "Write Markdown…",
        empty: "Preview appears here…",
      },
    },
  },
  presets: {},
} satisfies CategoryDict;

export default text;
