import { parse as parseYaml, stringify as stringifyYaml } from "yaml";
import type { TransformResult } from "@/features/tools/logic/transforms";

export function formatYaml(input: string, mode: "format" | "minify" | "to-json" | "from-json"): TransformResult {
  if (!input.trim()) return { output: "" };

  try {
    if (mode === "from-json") {
      const parsed = JSON.parse(input) as unknown;
      return { output: stringifyYaml(parsed, { indent: 2 }) };
    }

    const parsed = parseYaml(input) as unknown;

    if (mode === "to-json") {
      return { output: JSON.stringify(parsed, null, 2), debug: { message: "YAML → JSON" } };
    }

    if (mode === "minify") {
      return { output: stringifyYaml(parsed) };
    }

    return { output: stringifyYaml(parsed, { indent: 2 }) };
  } catch (error) {
    return {
      output: "",
      error: error instanceof Error ? error.message : "YAML processing failed.",
    };
  }
}
