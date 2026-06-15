import { searchTools, toolMap } from "@/features/tools/registry/tools";

export type NlRoute = {
  slug: string;
  label: string;
  confidence: number;
  reason: string;
};

const NL_PATTERNS: { pattern: RegExp; slug: string; label: string }[] = [
  { pattern: /json\s+to\s+(ts|typescript)/i, slug: "json-formatter", label: "JSON Formatter" },
  { pattern: /convert\s+json/i, slug: "json-formatter", label: "JSON Formatter" },
  { pattern: /format\s+json|prettify\s+json|beautify\s+json/i, slug: "json-formatter", label: "JSON Formatter" },
  { pattern: /validate\s+json|check\s+json/i, slug: "json-formatter", label: "JSON Formatter" },
  { pattern: /compare\s+json|diff\s+json/i, slug: "json-compare", label: "JSON Compare" },
  { pattern: /decode\s+jwt|jwt\s+decode|inspect\s+jwt/i, slug: "jwt-decoder", label: "JWT Decoder" },
  { pattern: /base64\s+decode|decode\s+base64/i, slug: "base64", label: "Base64" },
  { pattern: /base64\s+encode|encode\s+base64/i, slug: "base64", label: "Base64" },
  { pattern: /url\s+encode|encode\s+url/i, slug: "url-encode", label: "URL Encode" },
  { pattern: /url\s+decode|decode\s+url|parse\s+url/i, slug: "url-encode", label: "URL Parser" },
  { pattern: /generate\s+uuid|uuid\s+generator|new\s+uuid/i, slug: "uuid-generator", label: "UUID Generator" },
  { pattern: /regex\s+test|test\s+regex|regular\s+expression/i, slug: "regex-tester", label: "Regex Tester" },
  { pattern: /word\s+count|count\s+words/i, slug: "word-counter", label: "Word Counter" },
  { pattern: /password\s+generat|generate\s+password/i, slug: "password-generator", label: "Password Generator" },
  { pattern: /hash\s+generat|sha\s*256|checksum/i, slug: "hash-generator", label: "Hash Generator" },
  { pattern: /compress\s+image|resize\s+image|optimize\s+image/i, slug: "image-compressor", label: "Image Compressor" },
  { pattern: /view\s+csv|csv\s+viewer|open\s+csv/i, slug: "csv-viewer", label: "CSV Viewer" },
  { pattern: /case\s+convert|camel\s*case|snake\s*case/i, slug: "case-converter", label: "Case Converter" },
  { pattern: /html\s+encode|encode\s+html|html\s+entities/i, slug: "html-encode", label: "HTML Encode" },
  { pattern: /html\s+decode|decode\s+html/i, slug: "html-encode", label: "HTML Decode" },
  { pattern: /unix\s+timestamp|epoch|timestamp\s+convert/i, slug: "timestamp-converter", label: "Timestamp Converter" },
  { pattern: /slug\s+generat|url\s+slug/i, slug: "slug-generator", label: "Slug Generator" },
  { pattern: /lorem\s+ipsum|placeholder\s+text/i, slug: "lorem-ipsum-generator", label: "Lorem Ipsum" },
  { pattern: /sort\s+lines|line\s+sorter|dedupe\s+lines/i, slug: "line-sorter", label: "Line Sorter" },
  { pattern: /color\s+convert|hex\s+to\s+rgb|rgb\s+to\s+hex/i, slug: "color-converter", label: "Color Converter" },
  { pattern: /password\s+strength|check\s+password/i, slug: "password-strength-checker", label: "Password Strength" },
  { pattern: /hmac|message\s+auth/i, slug: "hmac-generator", label: "HMAC Generator" },
  { pattern: /generate\s+token|api\s+token/i, slug: "token-generator", label: "Token Generator" },
  { pattern: /qr\s+code|generate\s+qr/i, slug: "qr-code-generator", label: "QR Code" },
  { pattern: /random\s+number|random\s+integer/i, slug: "random-number-generator", label: "Random Number" },
  { pattern: /unit\s+convert|celsius|fahrenheit/i, slug: "unit-converter", label: "Unit Converter" },
  { pattern: /random\s+string/i, slug: "random-string-generator", label: "Random String" },
  { pattern: /unicode\s+encode|unicode\s+decode|\\u/i, slug: "unicode-encode", label: "Unicode Encode" },
  { pattern: /find\s+and\s+replace|find\s+replace/i, slug: "find-replace", label: "Find & Replace" },
  { pattern: /clean\s+text|trim\s+lines|remove\s+blank/i, slug: "text-cleaner", label: "Text Cleaner" },
  { pattern: /csv\s+to\s+json|json\s+to\s+csv/i, slug: "csv-json-converter", label: "CSV JSON Converter" },
  { pattern: /minify\s+json|json\s+minify/i, slug: "json-minifier", label: "JSON Minifier" },
  { pattern: /json\s+to\s+(ts|typescript)/i, slug: "json-to-typescript", label: "JSON to TypeScript" },
  { pattern: /cron\s+parser|parse\s+cron|crontab/i, slug: "cron-parser", label: "Cron Parser" },
  { pattern: /ulid|generate\s+ulid/i, slug: "ulid-generator", label: "ULID Generator" },
  { pattern: /text\s+diff|diff\s+text|compare\s+text/i, slug: "text-diff", label: "Text Diff" },
  { pattern: /markdown\s+preview|preview\s+markdown/i, slug: "markdown-preview", label: "Markdown Preview" },
  { pattern: /format\s+html|html\s+format/i, slug: "html-formatter", label: "HTML Formatter" },
  { pattern: /format\s+sql|sql\s+format/i, slug: "sql-formatter", label: "SQL Formatter" },
  { pattern: /format\s+xml|xml\s+format/i, slug: "xml-formatter", label: "XML Formatter" },
  { pattern: /http\s+status|status\s+code\s+404/i, slug: "http-status-lookup", label: "HTTP Status" },
  { pattern: /mime\s+type|content\s+type\s+lookup/i, slug: "mime-type-lookup", label: "MIME Lookup" },
  { pattern: /user\s+agent|parse\s+ua/i, slug: "user-agent-parser", label: "User Agent Parser" },
  { pattern: /query\s+param|query\s+string\s+build/i, slug: "query-param-builder", label: "Query Params" },
  { pattern: /curl\s+to\s+fetch|convert\s+curl/i, slug: "curl-to-fetch", label: "cURL to Fetch" },
  { pattern: /utm\s+build|utm\s+generator|campaign\s+url/i, slug: "utm-builder", label: "UTM Builder" },
  { pattern: /fake\s+data|mock\s+data|test\s+data/i, slug: "fake-data-generator", label: "Fake Data" },
  { pattern: /aes\s+encrypt|encrypt\s+text|decrypt\s+text/i, slug: "aes-encrypt", label: "AES Encrypt" },
  { pattern: /jwt\s+generat|sign\s+jwt|create\s+jwt/i, slug: "jwt-generator", label: "JWT Generator" },
  { pattern: /resize\s+image|image\s+resiz/i, slug: "image-resizer", label: "Image Resizer" },
  { pattern: /convert\s+image|png\s+to\s+jpg|webp\s+convert/i, slug: "image-format-converter", label: "Image Converter" },
  { pattern: /fetch\s+to\s+curl|javascript\s+to\s+curl/i, slug: "fetch-to-curl", label: "Fetch to cURL" },
  { pattern: /parse\s+headers|http\s+header/i, slug: "http-header-parser", label: "HTTP Header Parser" },
  { pattern: /content\s+type\s+parse|parse\s+content\s+type/i, slug: "content-type-parser", label: "Content-Type Parser" },
  { pattern: /jsonpath|json\s+path/i, slug: "jsonpath-tester", label: "JSONPath Tester" },
  { pattern: /json\s+schema\s+valid/i, slug: "json-schema-validator", label: "JSON Schema Validator" },
  { pattern: /json\s+to\s+schema|generate\s+json\s+schema/i, slug: "json-to-json-schema", label: "JSON to Schema" },
  { pattern: /format\s+yaml|yaml\s+to\s+json|json\s+to\s+yaml/i, slug: "yaml-formatter", label: "YAML Formatter" },
  { pattern: /format\s+css|css\s+format/i, slug: "css-formatter", label: "CSS Formatter" },
  { pattern: /format\s+javascript|format\s+js|js\s+beautif/i, slug: "javascript-formatter", label: "JS Formatter" },
  { pattern: /escape\s+string|unescape\s+string|js\s+string/i, slug: "string-escaper", label: "String Escape" },
  { pattern: /binary\s+to\s+hex|hex\s+to\s+decimal|base\s+convert/i, slug: "number-base-converter", label: "Base Converter" },
  { pattern: /bcrypt/i, slug: "bcrypt-generator", label: "Bcrypt Generator" },
  { pattern: /json\s+diff/i, slug: "json-diff-viewer", label: "JSON Diff" },
  { pattern: /typescript\s+to\s+schema|ts\s+to\s+json\s+schema/i, slug: "typescript-to-json-schema", label: "TS to Schema" },
  { pattern: /rest\s+request|api\s+builder/i, slug: "rest-request-builder", label: "REST Builder" },
  { pattern: /webhook/i, slug: "webhook-tester", label: "Webhook Tester" },
  { pattern: /character\s+count|char\s+count/i, slug: "character-counter", label: "Character Counter" },
  { pattern: /secure\s+notes|private\s+notes/i, slug: "secure-notes", label: "Secure Notes" },
  { pattern: /timezone|time\s+zone/i, slug: "timezone-converter", label: "Timezone Converter" },
  { pattern: /date\s+calculat|add\s+days/i, slug: "date-calculator", label: "Date Calculator" },
  { pattern: /countdown\s+timer/i, slug: "countdown-timer", label: "Countdown Timer" },
  { pattern: /pomodoro/i, slug: "pomodoro-timer", label: "Pomodoro" },
  { pattern: /checklist|todo\s+list/i, slug: "checklist-tool", label: "Checklist" },
];

export function looksLikeNaturalLanguage(text: string): boolean {
  const t = text.trim();
  if (t.length < 4) return false;
  if (t.startsWith("{") || t.startsWith("[") || t.startsWith("eyJ")) return false;
  try {
    new URL(t);
    return false;
  } catch {
    /* not a url */
  }
  return /[a-z]{3,}/i.test(t) && /\s/.test(t);
}

export function resolveNaturalLanguage(query: string): NlRoute | null {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return null;

  for (const { pattern, slug } of NL_PATTERNS) {
    if (!pattern.test(normalized)) continue;
    const tool = toolMap[slug];
    if (tool?.status !== "available") continue;
    return {
      slug: tool.slug,
      label: tool.name,
      confidence: 0.92,
      reason: `Matched: "${query.trim()}"`,
    };
  }

  const searchHits = searchTools(normalized).filter((tool) => tool.status === "available");
  if (searchHits.length === 1) {
    return {
      slug: searchHits[0].slug,
      label: searchHits[0].name,
      confidence: 0.75,
      reason: "Single tool name match",
    };
  }

  return null;
}
