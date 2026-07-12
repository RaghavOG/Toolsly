import { searchTools, toolMap } from "@/features/tools/registry/tools";

export type NlRoute = {
  slug: string;
  label: string;
  confidence: number;
  reason: string;
};

type IntentRule = {
  slug: string;
  /** Higher wins when multiple rules match. Prefer specific intents. */
  weight: number;
  patterns: RegExp[];
};

/**
 * Soft filler words stripped before matching.
 * Keep directional words (to/from/into) — they are part of intents like "curl to fetch".
 */
const FILLER_WORDS =
  /\b(please|pls|just|my|me|this|that|these|those|some|any|a|an|the|of|and|or|can|you|i|want|need|help|how|do|does|tool)\b/gi;

/**
 * Intent rules — more specific patterns use higher weights so
 * "json to typescript" beats "convert json", and "resize image" beats "compress image".
 */
const INTENT_RULES: IntentRule[] = [
  // JSON family (specific first)
  {
    slug: "json-to-typescript",
    weight: 100,
    patterns: [/json\s+to\s+(ts|typescript)/, /(ts|typescript)\s+from\s+json/, /json\s+typescript/],
  },
  {
    slug: "json-to-json-schema",
    weight: 95,
    patterns: [/json\s+to\s+(json\s+)?schema/, /generate\s+(json\s+)?schema/, /infer\s+schema/],
  },
  {
    slug: "typescript-to-json-schema",
    weight: 95,
    patterns: [/typescript\s+to\s+(json\s+)?schema/, /ts\s+to\s+(json\s+)?schema/],
  },
  {
    slug: "json-schema-validator",
    weight: 90,
    patterns: [/json\s+schema\s+valid/, /validate\s+(against\s+)?schema/, /schema\s+valid/],
  },
  {
    slug: "jsonpath-tester",
    weight: 90,
    patterns: [/json\s*path/, /jsonpath/],
  },
  {
    slug: "json-diff-viewer",
    weight: 88,
    patterns: [/json\s+diff/, /diff\s+json/],
  },
  {
    slug: "json-compare",
    weight: 85,
    patterns: [/compare\s+json/, /json\s+compare/],
  },
  {
    slug: "json-minifier",
    weight: 85,
    patterns: [/minify\s+json/, /json\s+minify/, /compact\s+json/, /uglify\s+json/],
  },
  {
    slug: "json-validator",
    weight: 82,
    patterns: [/validate\s+json/, /check\s+json/, /json\s+valid/, /is\s+valid\s+json/],
  },
  {
    slug: "csv-json-converter",
    weight: 90,
    patterns: [/csv\s+to\s+json/, /json\s+to\s+csv/, /convert\s+csv/],
  },
  {
    slug: "yaml-formatter",
    weight: 88,
    patterns: [/format\s+yaml/, /yaml\s+format/, /yaml\s+to\s+json/, /json\s+to\s+yaml/, /prettify\s+yaml/],
  },
  {
    slug: "json-formatter",
    weight: 86,
    patterns: [
      /format\s+json/,
      /prettify\s+json/,
      /beautify\s+json/,
      /pretty\s+print\s+json/,
      /convert\s+json/,
    ],
  },
  {
    slug: "json-formatter",
    weight: 60,
    patterns: [/\bjson\b/],
  },

  // Auth / crypto
  {
    slug: "jwt-generator",
    weight: 90,
    patterns: [/jwt\s+generat/, /sign\s+jwt/, /create\s+jwt/, /generate\s+jwt/, /encode\s+jwt/],
  },
  {
    slug: "jwt-decoder",
    weight: 85,
    patterns: [/decode\s+jwt/, /jwt\s+decode/, /inspect\s+jwt/, /parse\s+jwt/, /read\s+jwt/, /\bjwt\b/],
  },
  {
    slug: "aes-encrypt",
    weight: 85,
    patterns: [/aes/, /encrypt\s+text/, /decrypt\s+text/, /encrypt\s+string/, /decrypt\s+string/],
  },
  {
    slug: "bcrypt-generator",
    weight: 90,
    patterns: [/bcrypt/, /password\s+hash/],
  },
  {
    slug: "hmac-generator",
    weight: 85,
    patterns: [/\bhmac\b/, /message\s+auth/],
  },
  {
    slug: "hash-generator",
    weight: 80,
    patterns: [/hash\s+generat/, /sha\s*-?\s*256/, /sha\s*-?\s*1/, /md5/, /checksum/, /\bhash\b/],
  },
  {
    slug: "password-strength-checker",
    weight: 88,
    patterns: [/password\s+strength/, /check\s+password/, /strong\s+password/, /password\s+score/],
  },
  {
    slug: "password-generator",
    weight: 82,
    patterns: [/password\s+generat/, /generate\s+password/, /random\s+password/, /\bpassword\b/],
  },
  {
    slug: "token-generator",
    weight: 80,
    patterns: [/generate\s+token/, /api\s+token/, /secret\s+token/, /random\s+token/],
  },

  // Encode / decode
  {
    slug: "base64",
    weight: 85,
    patterns: [/base\s*-?\s*64/, /b64/],
  },
  {
    slug: "url-encode",
    weight: 82,
    patterns: [/url\s+encode/, /encode\s+url/, /url\s+decode/, /decode\s+url/, /parse\s+url/, /percent\s+encode/],
  },
  {
    slug: "html-encode",
    weight: 82,
    patterns: [/html\s+encode/, /encode\s+html/, /html\s+decode/, /decode\s+html/, /html\s+entities/],
  },
  {
    slug: "unicode-encode",
    weight: 82,
    patterns: [/unicode\s+encode/, /unicode\s+decode/, /\\u[0-9a-fA-F]+/, /escape\s+unicode/],
  },
  {
    slug: "string-escaper",
    weight: 80,
    patterns: [/escape\s+string/, /unescape\s+string/, /js\s+string\s+escape/, /string\s+escape/],
  },

  // Generators / IDs
  {
    slug: "uuid-generator",
    weight: 88,
    patterns: [/generate\s+uuid/, /uuid\s+generat/, /new\s+uuid/, /guid/, /\buuid\b/],
  },
  {
    slug: "ulid-generator",
    weight: 90,
    patterns: [/\bulid\b/, /generate\s+ulid/],
  },
  {
    slug: "slug-generator",
    weight: 82,
    patterns: [/slug\s+generat/, /url\s+slug/, /make\s+slug/, /\bslugify\b/],
  },
  {
    slug: "lorem-ipsum-generator",
    weight: 88,
    patterns: [/lorem(\s+ipsum)?/, /placeholder\s+text/, /dummy\s+text/],
  },
  {
    slug: "fake-data-generator",
    weight: 85,
    patterns: [/fake\s+data/, /mock\s+data/, /test\s+data/, /dummy\s+data/, /faker/],
  },
  {
    slug: "qr-code-generator",
    weight: 88,
    patterns: [/qr\s*code/, /generate\s+qr/],
  },
  {
    slug: "random-number-generator",
    weight: 82,
    patterns: [/random\s+number/, /random\s+integer/, /random\s+int/],
  },
  {
    slug: "random-string-generator",
    weight: 82,
    patterns: [/random\s+string/, /generate\s+string/],
  },

  // Text / formatters
  {
    slug: "regex-tester",
    weight: 88,
    patterns: [/regex\s+test/, /test\s+regex/, /regular\s+expression/, /\bregexp?\b/],
  },
  {
    slug: "find-replace",
    weight: 85,
    patterns: [/find\s+(and\s+)?replace/, /search\s+replace/],
  },
  {
    slug: "text-cleaner",
    weight: 82,
    patterns: [/clean\s+text/, /trim\s+lines/, /remove\s+blank/, /strip\s+whitespace/],
  },
  {
    slug: "text-diff",
    weight: 85,
    patterns: [/text\s+diff/, /diff\s+text/, /compare\s+text/, /diff\s+two/],
  },
  {
    slug: "line-sorter",
    weight: 82,
    patterns: [/sort\s+lines/, /line\s+sorter/, /dedupe\s+lines/, /unique\s+lines/],
  },
  {
    slug: "case-converter",
    weight: 85,
    patterns: [/case\s+convert/, /camel\s*case/, /snake\s*case/, /kebab\s*case/, /pascal\s*case/, /title\s*case/],
  },
  {
    slug: "word-counter",
    weight: 82,
    patterns: [/word\s+count/, /count\s+words/, /\bwc\b/],
  },
  {
    slug: "character-counter",
    weight: 82,
    patterns: [/character\s+count/, /char\s+count/, /count\s+characters/],
  },
  {
    slug: "markdown-preview",
    weight: 85,
    patterns: [/markdown\s+preview/, /preview\s+markdown/, /\bmd\s+preview\b/, /\bmarkdown\b/],
  },
  {
    slug: "html-formatter",
    weight: 82,
    patterns: [/format\s+html/, /html\s+format/, /prettify\s+html/, /beautify\s+html/],
  },
  {
    slug: "sql-formatter",
    weight: 85,
    patterns: [/format\s+sql/, /sql\s+format/, /prettify\s+sql/, /\bsql\b/],
  },
  {
    slug: "xml-formatter",
    weight: 85,
    patterns: [/format\s+xml/, /xml\s+format/, /prettify\s+xml/, /\bxml\b/],
  },
  {
    slug: "css-formatter",
    weight: 85,
    patterns: [/format\s+css/, /css\s+format/, /prettify\s+css/, /beautify\s+css/],
  },
  {
    slug: "javascript-formatter",
    weight: 85,
    patterns: [
      /format\s+(java)?script\b/,
      /format\s+js\b/,
      /\bjs\s+beautif/,
      /prettify\s+js\b/,
      /beautify\s+js\b/,
    ],
  },

  // Images
  {
    slug: "image-resizer",
    weight: 90,
    patterns: [/resize\s+image/, /image\s+resiz/, /scale\s+image/, /change\s+image\s+size/],
  },
  {
    slug: "image-format-converter",
    weight: 88,
    patterns: [/convert\s+image/, /png\s+to\s+jpe?g/, /jpe?g\s+to\s+png/, /webp\s+convert/, /image\s+format/],
  },
  {
    slug: "image-compressor",
    weight: 82,
    patterns: [/compress\s+image/, /optimize\s+image/, /shrink\s+image/, /image\s+compress/],
  },

  // Web / HTTP
  {
    slug: "curl-to-fetch",
    weight: 92,
    patterns: [/curl\s+to\s+fetch/, /convert\s+curl/, /curl\s+convert/],
  },
  {
    slug: "fetch-to-curl",
    weight: 92,
    patterns: [/fetch\s+to\s+curl/, /javascript\s+to\s+curl/, /\bjs\s+to\s+curl/],
  },
  {
    slug: "http-header-parser",
    weight: 85,
    patterns: [/parse\s+headers?/, /http\s+headers?/, /request\s+headers?/],
  },
  {
    slug: "content-type-parser",
    weight: 85,
    patterns: [/content[- ]type\s+parse/, /parse\s+content[- ]type/],
  },
  {
    slug: "http-status-lookup",
    weight: 85,
    patterns: [/http\s+status/, /status\s+code/, /\b404\b/, /\b503\b/],
  },
  {
    slug: "mime-type-lookup",
    weight: 85,
    patterns: [/mime\s+type/, /content\s+type\s+lookup/, /\bmime\b/],
  },
  {
    slug: "user-agent-parser",
    weight: 85,
    patterns: [/user[- ]agent/, /parse\s+ua/, /\bua\s+parse/],
  },
  {
    slug: "query-param-builder",
    weight: 85,
    patterns: [/query\s+param/, /query\s+string/, /url\s+params?/],
  },
  {
    slug: "utm-builder",
    weight: 88,
    patterns: [/\butm\b/, /campaign\s+url/, /tracking\s+url/],
  },
  {
    slug: "rest-request-builder",
    weight: 85,
    patterns: [/rest\s+request/, /api\s+builder/, /http\s+request\s+build/, /api\s+request/],
  },
  // {
  //   slug: "webhook-tester",
  //   weight: 88,
  //   patterns: [/webhook/],
  // },
  {
    slug: "cron-parser",
    weight: 88,
    patterns: [/cron\s+parser/, /parse\s+cron/, /crontab/, /\bcron\b/],
  },

  // Data / converters
  {
    slug: "csv-viewer",
    weight: 82,
    patterns: [/view\s+csv/, /csv\s+viewer/, /open\s+csv/, /\bcsv\b/],
  },
  {
    slug: "color-converter",
    weight: 85,
    patterns: [/color\s+convert/, /hex\s+to\s+rgb/, /rgb\s+to\s+hex/, /hsl\s+to/, /\bhex\s+color\b/],
  },
  {
    slug: "number-base-converter",
    weight: 85,
    patterns: [/binary\s+to\s+hex/, /hex\s+to\s+decimal/, /base\s+convert/, /decimal\s+to\s+binary/],
  },
  {
    slug: "unit-converter",
    weight: 82,
    patterns: [/unit\s+convert/, /celsius/, /fahrenheit/, /kilograms?\s+to/, /miles?\s+to/],
  },
  {
    slug: "timestamp-converter",
    weight: 85,
    patterns: [/unix\s+timestamp/, /\bepoch\b/, /timestamp\s+convert/, /epoch\s+to\s+date/],
  },
  {
    slug: "timezone-converter",
    weight: 88,
    patterns: [/time\s*-?\s*zone/, /timezone/, /convert\s+time\s+zone/],
  },
  {
    slug: "date-calculator",
    weight: 85,
    patterns: [/date\s+calculat/, /add\s+days/, /days\s+between/, /date\s+diff/],
  },

  // Productivity
  {
    slug: "kanban-board",
    weight: 92,
    patterns: [/kanban/, /task\s+board/, /project\s+board/, /scrum\s+board/],
  },
  {
    slug: "checklist-tool",
    weight: 88,
    patterns: [/checklist/, /todo\s+list/, /to[- ]do\s+list/, /\btodos?\b/],
  },
  {
    slug: "pomodoro-timer",
    weight: 92,
    patterns: [/pomodoro/],
  },
  {
    slug: "countdown-timer",
    weight: 88,
    patterns: [/countdown/, /count\s+down\s+timer/],
  },
  {
    slug: "secure-notes",
    weight: 88,
    patterns: [/secure\s+notes?/, /private\s+notes?/, /encrypted\s+notes?/],
  },
];

/** Single-token aliases that count as natural-language intents (no spaces required). */
const KNOWN_INTENT_TOKENS = new Set(
  [
    "json",
    "jwt",
    "uuid",
    "guid",
    "ulid",
    "base64",
    "b64",
    "regex",
    "regexp",
    "cron",
    "bcrypt",
    "hmac",
    "kanban",
    "pomodoro",
    "markdown",
    "yaml",
    "xml",
    "sql",
    "csv",
    "utm",
    "aes",
    "bcrypt",
    "lorem",
    "slugify",
    "jsonpath",
  ].map((t) => t.toLowerCase()),
);

function normalizeQuery(query: string): string {
  return query
    .trim()
    .toLowerCase()
    .replace(/[''`]/g, "")
    .replace(/[^\w\s.+#-]/g, " ")
    .replace(FILLER_WORDS, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function availableTool(slug: string) {
  const tool = toolMap[slug];
  return tool?.status === "available" ? tool : null;
}

function confidenceFromWeight(weight: number, via: "pattern" | "search" | "alias"): number {
  if (via === "pattern") {
    if (weight >= 90) return 0.95;
    if (weight >= 80) return 0.92;
    return 0.88;
  }
  if (via === "alias") return 0.9;
  return 0.78;
}

function matchIntentRules(normalized: string): NlRoute | null {
  let best: { slug: string; weight: number; matched: string } | null = null;

  for (const rule of INTENT_RULES) {
    if (!availableTool(rule.slug)) continue;

    for (const pattern of rule.patterns) {
      // Clone without sticky lastIndex side effects
      const re = new RegExp(pattern.source, pattern.flags.includes("i") ? pattern.flags : `${pattern.flags}i`);
      const match = normalized.match(re);
      if (!match) continue;

      const specificity = rule.weight + Math.min(match[0].length, 20);
      if (!best || specificity > best.weight) {
        best = { slug: rule.slug, weight: specificity, matched: match[0] };
      }
      break;
    }
  }

  if (!best) return null;

  const tool = availableTool(best.slug);
  if (!tool) return null;

  return {
    slug: tool.slug,
    label: tool.name,
    confidence: confidenceFromWeight(best.weight, "pattern"),
    reason: `Matched “${best.matched}”`,
  };
}

function matchKnownAlias(normalized: string): NlRoute | null {
  const tokens = normalized.split(/\s+/).filter(Boolean);
  if (tokens.length !== 1) return null;

  const token = tokens[0];
  if (!KNOWN_INTENT_TOKENS.has(token)) return null;

  // Prefer dedicated single-token routes via the same intent table
  const viaRules = matchIntentRules(token);
  if (viaRules) {
    return {
      ...viaRules,
      confidence: confidenceFromWeight(90, "alias"),
      reason: `Alias “${token}”`,
    };
  }

  return null;
}

function matchSearchFallback(rawQuery: string, normalized: string): NlRoute | null {
  const candidates = [
    ...searchTools(normalized),
    ...(normalized !== rawQuery.trim().toLowerCase() ? searchTools(rawQuery) : []),
  ].filter((tool) => tool.status === "available");

  if (candidates.length === 0) return null;

  const unique = Array.from(new Map(candidates.map((t) => [t.slug, t])).values());
  const q = normalized;

  const scored = unique.map((tool) => {
    const name = tool.name.toLowerCase();
    const slug = tool.slug.toLowerCase();
    const tags = tool.tags.join(" ").toLowerCase();
    const keywords = tool.keywords.join(" ").toLowerCase();

    let score = 0;
    if (name === q || slug === q || slug === q.replace(/\s+/g, "-")) score += 100;
    else if (name.startsWith(q) || slug.startsWith(q)) score += 70;
    else if (name.includes(q) || slug.includes(q.replace(/\s+/g, "-"))) score += 50;
    else if (tags.includes(q) || keywords.includes(q)) score += 35;

    for (const token of q.split(/\s+/)) {
      if (token.length < 3) continue;
      if (name.includes(token) || slug.includes(token) || tags.includes(token) || keywords.includes(token)) {
        score += 8;
      }
    }

    return { tool, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const top = scored[0];
  const second = scored[1];

  // Require a clear winner (or only one hit)
  if (!top || top.score < 35) return null;
  if (second && top.score - second.score < 15 && unique.length > 1) return null;

  return {
    slug: top.tool.slug,
    label: top.tool.name,
    confidence: confidenceFromWeight(top.score, "search"),
    reason: unique.length === 1 ? "Single tool name match" : "Best tool name match",
  };
}

export function looksLikeNaturalLanguage(text: string): boolean {
  const t = text.trim();
  if (t.length < 3) return false;
  if (t.startsWith("{") || t.startsWith("[") || t.startsWith("eyJ")) return false;
  if (t.includes("://") || /^[\w.-]+\.[a-z]{2,}(\/|$)/i.test(t)) {
    try {
      // Absolute URLs and bare domains should not be treated as NL
      new URL(t.includes("://") ? t : `https://${t}`);
      if (t.includes(".") && !/\s/.test(t)) return false;
    } catch {
      /* not a url */
    }
  }

  const normalized = normalizeQuery(t);
  if (!normalized) return false;

  const tokens = normalized.split(/\s+/);
  if (tokens.length === 1) {
    return KNOWN_INTENT_TOKENS.has(tokens[0]);
  }

  return /[a-z]{3,}/i.test(normalized);
}

export function resolveNaturalLanguage(query: string): NlRoute | null {
  const raw = query.trim();
  if (!raw) return null;

  const normalized = normalizeQuery(raw);
  if (!normalized) return null;

  return (
    matchIntentRules(normalized) ??
    matchKnownAlias(normalized) ??
    matchSearchFallback(raw, normalized)
  );
}

/** Ranked alternate routes for UI suggestions (best first). */
export function resolveNaturalLanguageCandidates(query: string, limit = 3): NlRoute[] {
  const primary = resolveNaturalLanguage(query);
  if (!primary) return [];

  const normalized = normalizeQuery(query);
  const extras: NlRoute[] = [primary];
  const seen = new Set([primary.slug]);

  for (const rule of INTENT_RULES) {
    if (seen.has(rule.slug)) continue;
    const tool = availableTool(rule.slug);
    if (!tool) continue;

    const hit = rule.patterns.some((pattern) => {
      const re = new RegExp(pattern.source, pattern.flags.includes("i") ? pattern.flags : `${pattern.flags}i`);
      return re.test(normalized);
    });
    if (!hit) continue;

    seen.add(rule.slug);
    extras.push({
      slug: tool.slug,
      label: tool.name,
      confidence: confidenceFromWeight(rule.weight, "pattern") - 0.05,
      reason: `Also matched intent for ${tool.name}`,
    });
    if (extras.length >= limit) break;
  }

  return extras.slice(0, limit);
}
