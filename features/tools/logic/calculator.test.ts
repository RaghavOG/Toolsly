import { describe, expect, it } from "vitest";
import { getToolBySlug } from "@/features/tools/registry/tools";
import { evaluate } from "@/features/tools/logic/calculator";

describe("calculator tool", () => {
  it("is registered as an available tool page", () => {
    expect(getToolBySlug("calculator")).toMatchObject({
      name: "Calculator",
      status: "available",
      category: "productivity",
    });
  });

  describe("evaluate()", () => {
    it("adds two numbers", () => {
      expect(evaluate("2+3")).toBe("5");
    });

    it("subtracts two numbers", () => {
      expect(evaluate("10−4")).toBe("6");
    });

    it("multiplies two numbers", () => {
      expect(evaluate("6×7")).toBe("42");
    });

    it("divides two numbers", () => {
      expect(evaluate("20÷4")).toBe("5");
    });

    it("handles decimals", () => {
      expect(evaluate("0.1+0.2")).toBe("0.3");
    });

    it("supports chained operations with precedence", () => {
      expect(evaluate("2+3×4")).toBe("14");
      expect(evaluate("10÷2−3")).toBe("2");
    });

    it("allows negative first number", () => {
      expect(evaluate("−5+3")).toBe("−2");
      expect(evaluate("-5+3")).toBe("−2");
      expect(evaluate("−5×−2")).toBe("10");
      expect(evaluate("-0.5×2")).toBe("−1");
    });

    it("returns Error for multiple dots in a number", () => {
      expect(evaluate("1.2.3")).toBe("Error");
      expect(evaluate("1.2.3.4")).toBe("Error");
    });

    it("returns Error for malformed expression", () => {
      expect(evaluate("")).toBe("Error");
      expect(evaluate("+")).toBe("Error");
      expect(evaluate("5+")).toBe("Error");
      expect(evaluate("5×")).toBe("Error");
    });

    it("returns division by zero message", () => {
      expect(evaluate("5÷0")).toBe("Cannot divide by zero");
      expect(evaluate("10÷0")).toBe("Cannot divide by zero");
    });

    it("returns Error for invalid number like .", () => {
      expect(evaluate(".")).toBe("Error");
      expect(evaluate("5+.")).toBe("Error");
    });
  });
});
