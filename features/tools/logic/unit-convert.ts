import type { TransformResult } from "@/features/tools/logic/transforms";

export type UnitCategory = "length" | "weight" | "temperature" | "data";

type UnitDef = { id: string; label: string; toBase: (v: number) => number; fromBase: (v: number) => number };

const LENGTH_UNITS: UnitDef[] = [
  { id: "m", label: "Meters", toBase: (v) => v, fromBase: (v) => v },
  { id: "km", label: "Kilometers", toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
  { id: "cm", label: "Centimeters", toBase: (v) => v / 100, fromBase: (v) => v * 100 },
  { id: "mm", label: "Millimeters", toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
  { id: "mi", label: "Miles", toBase: (v) => v * 1609.344, fromBase: (v) => v / 1609.344 },
  { id: "ft", label: "Feet", toBase: (v) => v * 0.3048, fromBase: (v) => v / 0.3048 },
  { id: "in", label: "Inches", toBase: (v) => v * 0.0254, fromBase: (v) => v / 0.0254 },
];

const WEIGHT_UNITS: UnitDef[] = [
  { id: "kg", label: "Kilograms", toBase: (v) => v, fromBase: (v) => v },
  { id: "g", label: "Grams", toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
  { id: "mg", label: "Milligrams", toBase: (v) => v / 1_000_000, fromBase: (v) => v * 1_000_000 },
  { id: "lb", label: "Pounds", toBase: (v) => v * 0.453592, fromBase: (v) => v / 0.453592 },
  { id: "oz", label: "Ounces", toBase: (v) => v * 0.0283495, fromBase: (v) => v / 0.0283495 },
];

const DATA_UNITS: UnitDef[] = [
  { id: "b", label: "Bytes", toBase: (v) => v, fromBase: (v) => v },
  { id: "kb", label: "KB", toBase: (v) => v * 1024, fromBase: (v) => v / 1024 },
  { id: "mb", label: "MB", toBase: (v) => v * 1024 ** 2, fromBase: (v) => v / 1024 ** 2 },
  { id: "gb", label: "GB", toBase: (v) => v * 1024 ** 3, fromBase: (v) => v / 1024 ** 3 },
  { id: "tb", label: "TB", toBase: (v) => v * 1024 ** 4, fromBase: (v) => v / 1024 ** 4 },
];

const TEMPERATURE_UNITS: UnitDef[] = [
  {
    id: "c",
    label: "Celsius",
    toBase: (v) => v,
    fromBase: (v) => v,
  },
  {
    id: "f",
    label: "Fahrenheit",
    toBase: (v) => ((v - 32) * 5) / 9,
    fromBase: (v) => (v * 9) / 5 + 32,
  },
  {
    id: "k",
    label: "Kelvin",
    toBase: (v) => v - 273.15,
    fromBase: (v) => v + 273.15,
  },
];

export const UNIT_CATEGORIES: Record<UnitCategory, UnitDef[]> = {
  length: LENGTH_UNITS,
  weight: WEIGHT_UNITS,
  temperature: TEMPERATURE_UNITS,
  data: DATA_UNITS,
};

export function convertUnit(
  value: string,
  fromId: string,
  toId: string,
  category: UnitCategory,
): TransformResult {
  const trimmed = value.trim();
  if (!trimmed) return { output: "" };

  const num = Number(trimmed);
  if (!Number.isFinite(num)) return { output: "", error: "Enter a valid number." };

  const units = UNIT_CATEGORIES[category];
  const from = units.find((u) => u.id === fromId);
  const to = units.find((u) => u.id === toId);
  if (!from || !to) return { output: "", error: "Invalid unit selection." };

  const base = from.toBase(num);
  const result = to.fromBase(base);
  const formatted = Number.isInteger(result) ? String(result) : result.toFixed(6).replace(/\.?0+$/, "");

  return {
    output: [
      `${num} ${from.label} =`,
      `${formatted} ${to.label}`,
      "",
      ...units.map((u) => {
        const converted = u.fromBase(base);
        const val = Number.isInteger(converted) ? String(converted) : converted.toFixed(4);
        return `${u.label.padEnd(14)} ${val}`;
      }),
    ].join("\n"),
    debug: { message: `${from.label} → ${to.label}` },
  };
}
