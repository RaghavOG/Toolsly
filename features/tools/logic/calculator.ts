export function evaluate(expression: string): string {
  const normalized = expression.replace(/\s/g, "");
  if (!normalized || /\d\.\d*\./.test(normalized)) return "Error";

  const tokens = normalized.match(/\d+(?:\.\d*)?|\.\d+|[+−×÷-]/g);
  if (!tokens || tokens.join("") !== normalized) return "Error";

  const values: number[] = [];
  const operators: string[] = [];
  let expectNumber = true;
  for (const token of tokens) {
    if (expectNumber) {
      if (/^[+×÷−]$/.test(token) || token === "-") {
        if (token !== "−" && token !== "-") return "Error";
        values.push(-1);
        operators.push("×");
        continue;
      }
      const number = Number(token);
      if (!Number.isFinite(number)) return "Error";
      values.push(number);
      expectNumber = false;
    } else {
      if (!/^[+−×÷-]$/.test(token)) return "Error";
      operators.push(token === "-" ? "−" : token);
      expectNumber = true;
    }
  }
  if (expectNumber || values.length !== operators.length + 1) return "Error";

  for (const op of ["×", "÷"]) {
    for (let i = 0; i < operators.length;) {
      if (operators[i] === op) {
        if (op === "÷" && values[i + 1] === 0) return "Cannot divide by zero";
        values.splice(i, 2, op === "×" ? values[i] * values[i + 1] : values[i] / values[i + 1]);
        operators.splice(i, 1);
      } else i++;
    }
  }
  let result = values[0];
  operators.forEach((op, i) => { result = op === "+" ? result + values[i + 1] : result - values[i + 1]; });
  if (!Number.isFinite(result)) return "Error";
  return String(Number(result.toPrecision(12))).replace(/^-/, "−");
}