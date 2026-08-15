/** Per-tool SEO configuration — keywords, meta copy, and related tools. */
export type ToolSeoConfig = {
  primaryKeyword: string;
  secondaryKeywords: string[];
  metaTitle: string;
  metaDescription: string;
  relatedSlugs: string[];
  whatIs: string;
  howToUse: string[];
  whyUse: string;
  exampleInput: string;
  exampleOutput: string;
  commonErrors?: string[];
  faqs: { question: string; answer: string }[];
};

export const toolSeoBySlug: Record<string, ToolSeoConfig> = {
  "json-formatter": {
    primaryKeyword: "json formatter",
    secondaryKeywords: [
      "format json online",
      "json beautifier",
      "json validator tool",
      "minify json online",
    ],
    metaTitle: "JSON Formatter Online (Free, Fast & Private)",
    metaDescription:
      "Format, validate and beautify JSON instantly. Runs locally in your browser — free, fast, and private.",
    relatedSlugs: ["json-validator", "json-compare", "csv-viewer"],
    whatIs:
      "JSON formatting turns compact or messy JSON into readable, indented text. It also helps catch syntax errors before they break your API or config files.",
    howToUse: [
      "Paste or drop your JSON into the input area.",
      "The output updates instantly — no submit button needed.",
      "Use Debug mode to see the exact line and column of syntax errors.",
      "Copy or download the formatted result.",
    ],
    whyUse:
      "Toolsly runs entirely in your browser. Your JSON never leaves your device — ideal for API keys, configs, and sensitive payloads.",
    exampleInput: '{"name":"Toolsly","private":true,"tools":["json","base64"]}',
    exampleOutput: `{
  "name": "Toolsly",
  "private": true,
  "tools": ["json", "base64"]
}`,
    commonErrors: [
      "Trailing commas — JSON does not allow commas after the last item.",
      "Single quotes — use double quotes for strings.",
      "Unescaped characters — special chars inside strings must be escaped.",
    ],
    faqs: [
      {
        question: "Is this JSON formatter free?",
        answer: "Yes. Toolsly is free and runs locally in your browser with no account required.",
      },
      {
        question: "Does my JSON get uploaded to a server?",
        answer: "No. All processing happens on your device. Nothing is sent to our servers.",
      },
      {
        question: "Can I format large JSON files?",
        answer: "Yes, for reasonably sized payloads. Very large files may slow down the browser tab.",
      },
    ],
  },
  base64: {
    primaryKeyword: "base64 encoder decoder",
    secondaryKeywords: ["base64 encode online", "base64 decode free", "base64 converter"],
    metaTitle: "Base64 Encoder & Decoder Online (Free & Private)",
    metaDescription:
      "Encode and decode Base64 strings instantly in your browser. Free, private, no uploads.",
    relatedSlugs: ["jwt-decoder", "url-encode", "hash-generator"],
    whatIs:
      "Base64 encoding converts binary data into ASCII text. It's widely used in APIs, data URIs, and email attachments.",
    howToUse: [
      "Paste text to encode or a Base64 string to decode.",
      "Toggle Encode or Decode mode.",
      "Copy the result with one click.",
    ],
    whyUse:
      "Encode sensitive strings locally without sending data to third-party services.",
    exampleInput: "Hello, Toolsly!",
    exampleOutput: "SGVsbG8sIFRvb2xzbHkh",
    faqs: [
      {
        question: "What is Base64 used for?",
        answer: "Transferring binary data over text-only channels like JSON APIs or email.",
      },
      {
        question: "Is Base64 encryption?",
        answer: "No. Base64 is encoding, not encryption. Anyone can decode it.",
      },
    ],
  },
  "url-encode": {
    primaryKeyword: "url encoder decoder",
    secondaryKeywords: ["percent encoding online", "url decode free", "parse url online"],
    metaTitle: "URL Encoder & Decoder Online (Free & Private)",
    metaDescription:
      "Encode, decode, and parse URLs instantly. Runs locally — free and private.",
    relatedSlugs: ["base64", "jwt-decoder", "json-formatter"],
    whatIs:
      "URL encoding converts special characters into percent-encoded format (e.g. space → %20) so URLs are safe to transmit.",
    howToUse: [
      "Paste a URL or string to encode/decode.",
      "Full URLs are automatically parsed into protocol, host, path, and query params.",
      "Copy the encoded or decoded output.",
    ],
    whyUse:
      "Debug query strings and encode user input without online services that log your URLs.",
    exampleInput: "https://toolsly-sage.vercel.app/search?q=hello world",
    exampleOutput: "Protocol: https:\nHost: toolsly-sage.vercel.app\nPath: /search\nQuery: ?q=hello world",
    faqs: [
      {
        question: "What's the difference between encode and decode?",
        answer: "Encode converts special chars to %XX format. Decode reverses that process.",
      },
    ],
  },
  "uuid-generator": {
    primaryKeyword: "uuid generator",
    secondaryKeywords: ["guid generator online", "generate uuid v4 free", "random uuid"],
    metaTitle: "UUID Generator Online (Free & Instant)",
    metaDescription:
      "Generate RFC 4122 UUIDs instantly in your browser. Free, private, no sign-up.",
    relatedSlugs: ["password-generator", "hash-generator", "jwt-decoder"],
    whatIs:
      "A UUID (Universally Unique Identifier) is a 128-bit value used as a unique ID in databases, APIs, and distributed systems.",
    howToUse: ["Click Generate to create a new UUID.", "Copy the result to your clipboard."],
    whyUse:
      "Cryptographically random UUIDs generated locally — no server round-trip, no collision risk from shared generators.",
    exampleInput: "(click Generate)",
    exampleOutput: "3f2504e0-4f89-11d3-9a0c-0305e82c3301",
    faqs: [
      {
        question: "What UUID version does this generate?",
        answer: "RFC 4122 version 4 (random) UUIDs using crypto.getRandomValues().",
      },
    ],
  },
  "regex-tester": {
    primaryKeyword: "regex tester",
    secondaryKeywords: ["regular expression tester online", "regex matcher free", "test regex"],
    metaTitle: "Regex Tester Online (Free & Live)",
    metaDescription:
      "Test regular expressions with live matches. Runs in your browser — free and private.",
    relatedSlugs: ["json-formatter", "url-encode", "word-counter"],
    whatIs:
      "A regex tester lets you validate patterns against sample text and see matches in real time before using them in code.",
    howToUse: [
      "Enter your regex pattern in the first field.",
      "Paste test text in the second field.",
      "Enable Debug mode to see capture groups.",
      "Use Explain for a plain-English breakdown of your pattern.",
    ],
    whyUse:
      "Iterate on patterns quickly without switching to a REPL or writing throwaway scripts.",
    exampleInput: "\\d{3}-\\d{4}",
    exampleOutput: '#1: "555-1234" at index 12',
    commonErrors: [
      "Unescaped special characters — . * + ? need care inside patterns.",
      "Missing flags — use /pattern/g for global matches.",
    ],
    faqs: [
      {
        question: "Which regex flavor is supported?",
        answer: "JavaScript RegExp syntax, matching what runs in browsers and Node.js.",
      },
    ],
  },
  "word-counter": {
    primaryKeyword: "word counter",
    secondaryKeywords: ["character counter online", "count words free", "text statistics"],
    metaTitle: "Word Counter Online (Free & Instant)",
    metaDescription:
      "Count words, characters, and lines instantly. Private, browser-local, no uploads.",
    relatedSlugs: ["json-formatter", "regex-tester", "csv-viewer"],
    whatIs:
      "A word counter tallies words, characters, and lines in any text — useful for writing, SEO meta descriptions, and content limits.",
    howToUse: ["Paste or type your text.", "Stats update live as you edit."],
    whyUse: "Instant counts without pasting your draft into cloud-based writing tools.",
    exampleInput: "Toolsly is a local-first developer toolbox.",
    exampleOutput: "Words: 6\nCharacters: 38\nLines: 1",
    faqs: [
      {
        question: "How are words counted?",
        answer: "Split on whitespace — consecutive spaces count as one separator.",
      },
    ],
  },
  "password-generator": {
    primaryKeyword: "password generator",
    secondaryKeywords: ["secure password generator online", "random password free", "strong password"],
    metaTitle: "Password Generator Online (Free & Secure)",
    metaDescription:
      "Generate strong passwords locally in your browser. Cryptographically random, private, free.",
    relatedSlugs: ["uuid-generator", "hash-generator", "jwt-decoder"],
    whatIs:
      "A password generator creates random, hard-to-guess passwords using cryptographic randomness instead of predictable patterns.",
    howToUse: ["Click Generate.", "Copy the password immediately — it is not stored anywhere."],
    whyUse:
      "Passwords are generated on your device using crypto.getRandomValues() — never sent over the network.",
    exampleInput: "(click Generate)",
    exampleOutput: "k9#mPx2$vLqR8nW!",
    faqs: [
      {
        question: "Are generated passwords stored?",
        answer: "No. They exist only in your browser memory until you copy or leave the page.",
      },
    ],
  },
  "jwt-decoder": {
    primaryKeyword: "jwt decoder",
    secondaryKeywords: ["decode jwt online", "jwt parser free", "inspect json web token"],
    metaTitle: "JWT Decoder Online (Free & Private)",
    metaDescription:
      "Decode and inspect JWT tokens locally. View header and payload — nothing leaves your browser.",
    relatedSlugs: ["base64", "json-formatter", "hash-generator"],
    whatIs:
      "A JWT (JSON Web Token) carries signed claims between services. Decoding reveals the header and payload — useful for debugging auth flows.",
    howToUse: [
      "Paste a JWT (three dot-separated parts).",
      "Header and payload are decoded and formatted as JSON.",
      "Use Explain for a summary of standard claims like exp and iss.",
    ],
    whyUse:
      "Inspect tokens containing user data without pasting them into untrusted online decoders.",
    exampleInput: "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.signature",
    exampleOutput: "=== HEADER ===\n{ \"alg\": \"HS256\" }\n\n=== PAYLOAD ===\n{ \"sub\": \"1234567890\" }",
    commonErrors: [
      "Invalid structure — JWTs must have exactly three Base64url-encoded parts.",
      "Malformed Base64 — check for truncated or modified tokens.",
    ],
    faqs: [
      {
        question: "Does this verify the JWT signature?",
        answer: "No. This tool decodes and displays content only. Signature verification requires your secret key.",
      },
    ],
  },
  "csv-viewer": {
    primaryKeyword: "csv viewer",
    secondaryKeywords: ["view csv online", "csv parser free", "csv table viewer"],
    metaTitle: "CSV Viewer Online (Free & Private)",
    metaDescription:
      "View and inspect CSV files in a readable table format. Runs locally — free, no uploads.",
    relatedSlugs: ["json-formatter", "word-counter", "json-compare"],
    whatIs:
      "A CSV viewer renders comma-separated data as an aligned table so you can inspect spreadsheets and exports without Excel.",
    howToUse: [
      "Paste CSV text or drop a .csv file on the home page.",
      "Columns align automatically.",
      "Copy the formatted output.",
    ],
    whyUse: "Preview data exports privately — financial or user data never uploads to a server.",
    exampleInput: "name,role\nAlice,Engineer\nBob,Designer",
    exampleOutput: "name  | role\n------+----------\nAlice | Engineer\nBob   | Designer",
    faqs: [
      {
        question: "Does it handle quoted fields?",
        answer: "Yes. Fields wrapped in double quotes, including commas inside quotes, are parsed correctly.",
      },
    ],
  },
};

import { buildAutoToolSeo } from "@/lib/seo/auto-tool-seo";
import { getToolBySlug } from "@/features/tools/registry/tools";

export function getToolSeo(slug: string): ToolSeoConfig {
  const custom = toolSeoBySlug[slug];
  if (custom) return custom;

  const tool = getToolBySlug(slug);
  if (!tool) {
    return buildAutoToolSeo({
      id: slug,
      slug,
      name: slug.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase()),
      description: "A free browser-based developer utility.",
      category: "developer",
      tags: [],
      keywords: [slug.replace(/-/g, " ")],
      inputType: "text",
      outputType: "text",
      executionMode: "sync",
      supportsFileDrop: false,
      supportsCopy: true,
      supportsDownload: false,
      featured: false,
      status: "available",
    });
  }

  return buildAutoToolSeo(tool);
}
