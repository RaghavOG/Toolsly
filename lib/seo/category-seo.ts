import type { ToolCategoryId } from "@/features/tools/types";

export type CategorySeoConfig = {
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  intro: string;
};

export const categorySeoById: Record<ToolCategoryId, CategorySeoConfig> = {
  developer: {
    metaTitle: "Developer Tools Online (Free & Private)",
    metaDescription:
      "Free online developer tools — JSON formatter, regex tester, UUID generator, cron parser, and more. Runs locally in your browser.",
    keywords: [
      "developer tools online",
      "json formatter",
      "regex tester",
      "dev utilities",
      "browser developer tools",
    ],
    intro:
      "Format JSON, test regex, generate UUIDs, parse cron expressions, and more — all without sending data to a server.",
  },
  encoding: {
    metaTitle: "Encoding & Decoding Tools Online (Free & Private)",
    metaDescription:
      "Encode and decode Base64, URLs, JWTs, HTML entities, and Unicode — free browser tools with no uploads.",
    keywords: [
      "base64 encoder",
      "url encoder",
      "jwt decoder",
      "encoding tools online",
      "decode online free",
    ],
    intro:
      "Convert between common encoding formats safely. Every tool runs locally so tokens and payloads stay on your device.",
  },
  text: {
    metaTitle: "Text Tools Online (Free & Private)",
    metaDescription:
      "Word counter, case converter, slug generator, text diff, find & replace, and more — free text utilities in your browser.",
    keywords: [
      "word counter online",
      "text tools",
      "case converter",
      "text diff",
      "character counter",
    ],
    intro:
      "Count words, convert case, sort lines, diff text, and clean up copy — instant results with full privacy.",
  },
  security: {
    metaTitle: "Security Tools Online (Free & Private)",
    metaDescription:
      "Password generator, hash generator, HMAC, AES encrypt/decrypt, bcrypt, and token tools — all run locally in your browser.",
    keywords: [
      "password generator",
      "hash generator",
      "hmac generator",
      "aes encrypt online",
      "security tools",
    ],
    intro:
      "Generate passwords, compute hashes, and work with crypto primitives locally — secrets never leave your browser.",
  },
  productivity: {
    metaTitle: "Productivity Tools Online (Free & Private)",
    metaDescription:
      "QR code generator, image compressor, unit converter, timezone converter, pomodoro timer, and more — free browser utilities.",
    keywords: [
      "qr code generator",
      "unit converter",
      "image compressor",
      "productivity tools online",
      "timezone converter",
    ],
    intro:
      "Everyday utilities for images, time, units, and focus — fast, free, and private by design.",
  },
};

export function getCategorySeo(categoryId: ToolCategoryId): CategorySeoConfig {
  return categorySeoById[categoryId];
}
