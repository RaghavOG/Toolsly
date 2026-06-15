import Ajv from "ajv";
import type { TransformResult } from "@/features/tools/logic/transforms";

const ajv = new Ajv({ allErrors: true, strict: false });

export function validateJsonSchema(dataInput: string, schemaInput: string): TransformResult {
  if (!dataInput.trim() || !schemaInput.trim()) return { output: "" };

  try {
    const data = JSON.parse(dataInput) as unknown;
    const schema = JSON.parse(schemaInput) as object;
    const validate = ajv.compile(schema);
    const valid = validate(data);

    if (valid) {
      return {
        output: "✓ Valid — data matches schema.",
        debug: { message: "Validation passed" },
      };
    }

    const errors = (validate.errors ?? []).map(
      (err) => `• ${err.instancePath || "/"} ${err.message ?? "invalid"}${err.params ? ` (${JSON.stringify(err.params)})` : ""}`,
    );

    return {
      output: ["✗ Invalid — schema violations:", "", ...errors].join("\n"),
      debug: { message: `${errors.length} error(s)`, details: errors },
    };
  } catch (error) {
    return {
      output: "",
      error: error instanceof Error ? error.message : "Validation error.",
    };
  }
}
