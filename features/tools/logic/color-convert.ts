import type { TransformResult } from "@/features/tools/logic/transforms";

export type ColorFormat = "hex" | "rgb" | "hsl";

type Rgb = { r: number; g: number; b: number };

function parseHex(input: string): Rgb | null {
  const hex = input.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(hex)) return null;

  const normalized =
    hex.length === 3 ? hex.split("").map((c) => c + c).join("") : hex;

  return {
    r: Number.parseInt(normalized.slice(0, 2), 16),
    g: Number.parseInt(normalized.slice(2, 4), 16),
    b: Number.parseInt(normalized.slice(4, 6), 16),
  };
}

function parseRgb(input: string): Rgb | null {
  const match = input.trim().match(/^rgb\s*\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i);
  if (!match) return null;
  const r = Number(match[1]);
  const g = Number(match[2]);
  const b = Number(match[3]);
  if ([r, g, b].some((v) => v < 0 || v > 255)) return null;
  return { r, g, b };
}

function parseHsl(input: string): Rgb | null {
  const match = input
    .trim()
    .match(/^hsl\s*\(\s*(\d{1,3})\s*,\s*(\d{1,3})%\s*,\s*(\d{1,3})%\s*\)$/i);
  if (!match) return null;
  const h = Number(match[1]) / 360;
  const s = Number(match[2]) / 100;
  const l = Number(match[3]) / 100;
  return hslToRgb(h, s, l);
}

export function hslToRgbValues(h: number, s: number, l: number): Rgb {
  return hslToRgb(h / 360, s / 100, l / 100);
}

export function rgbToHslValues(rgb: Rgb): { h: number; s: number; l: number } {
  return rgbToHsl(rgb);
}

export function rgbToHex(rgb: Rgb): string {
  return toHex(rgb);
}

function hslToRgb(h: number, s: number, l: number): Rgb {
  if (s === 0) {
    const v = Math.round(l * 255);
    return { r: v, g: v, b: v };
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let x = t;
    if (x < 0) x += 1;
    if (x > 1) x -= 1;
    if (x < 1 / 6) return p + (q - p) * 6 * x;
    if (x < 1 / 2) return q;
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
    return p;
  };

  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;

  return {
    r: Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, h) * 255),
    b: Math.round(hue2rgb(p, q, h - 1 / 3) * 255),
  };
}

function rgbToHsl({ r, g, b }: Rgb): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;

  if (max === min) return { h: 0, s: 0, l: Math.round(l * 100) };

  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  h /= 6;

  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function toHex({ r, g, b }: Rgb): string {
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

function toRgb({ r, g, b }: Rgb): string {
  return `rgb(${r}, ${g}, ${b})`;
}

function toHsl(rgb: Rgb): string {
  const { h, s, l } = rgbToHsl(rgb);
  return `hsl(${h}, ${s}%, ${l}%)`;
}

function detectColor(input: string): Rgb | null {
  const trimmed = input.trim();
  if (trimmed.startsWith("#") || /^[0-9a-fA-F]{3,6}$/.test(trimmed)) return parseHex(trimmed);
  if (/^rgb/i.test(trimmed)) return parseRgb(trimmed);
  if (/^hsl/i.test(trimmed)) return parseHsl(trimmed);
  return null;
}

export type ParsedColor = {
  hex: string;
  rgb: string;
  hsl: string;
  r: number;
  g: number;
  b: number;
};

export function parseColorAll(input: string): ParsedColor | null {
  const rgb = detectColor(input);
  if (!rgb) return null;
  return { ...rgb, hex: toHex(rgb), rgb: toRgb(rgb), hsl: toHsl(rgb) };
}

export function convertColor(input: string, target: ColorFormat): TransformResult {
  if (!input.trim()) return { output: "" };

  const parsed = parseColorAll(input);
  if (!parsed) {
    return { output: "", error: "Unrecognized color. Use #hex, rgb(), or hsl()." };
  }

  return {
    output: [
      `HEX:  ${parsed.hex}`,
      `RGB:  ${parsed.rgb}`,
      `HSL:  ${parsed.hsl}`,
      "",
      `Selected: ${parsed[target]}`,
    ].join("\n"),
    debug: { message: "Converted color", details: [parsed[target]] },
  };
}
