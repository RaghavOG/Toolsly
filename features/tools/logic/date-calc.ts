import type { TransformResult } from "@/features/tools/logic/transforms";

export type DateCalcOp = "add-days" | "subtract-days" | "add-weeks" | "diff-days";

export function calculateDate(input: string, amount: string, op: DateCalcOp): TransformResult {
  if (!input.trim()) return { output: "" };

  const base = new Date(input.includes("T") ? input : `${input.trim()}T12:00:00`);
  if (Number.isNaN(base.getTime())) {
    return { output: "", error: "Invalid start date." };
  }

  const n = Number(amount);
  if (!Number.isFinite(n) && op !== "diff-days") {
    return { output: "", error: "Enter a valid number." };
  }

  if (op === "diff-days") {
    const other = new Date(amount.includes("T") ? amount : `${amount.trim()}T12:00:00`);
    if (Number.isNaN(other.getTime())) return { output: "", error: "Invalid end date." };
    const diffMs = other.getTime() - base.getTime();
    const days = Math.round(diffMs / (1000 * 60 * 60 * 24));
    return {
      output: [
        `From:  ${base.toDateString()}`,
        `To:    ${other.toDateString()}`,
        `Diff:  ${days} day(s)`,
        `Hours: ${Math.round(diffMs / (1000 * 60 * 60))}`,
      ].join("\n"),
    };
  }

  const result = new Date(base);
  const delta = op.includes("week") ? n * 7 : n;
  if (op.startsWith("add")) result.setDate(result.getDate() + delta);
  else result.setDate(result.getDate() - delta);

  return {
    output: [
      `Start:  ${base.toDateString()}`,
      `Result: ${result.toDateString()}`,
      `ISO:    ${result.toISOString()}`,
      `Unix:   ${result.getTime()}`,
    ].join("\n"),
  };
}
