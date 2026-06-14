import type { TransformResult } from "@/features/tools/logic/transforms";

const ENCODING = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

function encodeTime(time: number): string {
  let str = "";
  for (let i = 9; i >= 0; i--) {
    str = ENCODING[(time >> (i * 5)) & 31] + str;
  }
  return str;
}

function encodeRandom(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  let str = "";
  for (let i = 0; i < 10; i++) {
    str += ENCODING[bytes[i] & 31];
  }
  return str;
}

export function generateUlid(): string {
  return encodeTime(Date.now()) + encodeRandom();
}

const FIRST = ["James", "Emma", "Liam", "Olivia", "Noah", "Ava", "Ethan", "Sophia", "Mason", "Isabella"];
const LAST = ["Smith", "Johnson", "Brown", "Taylor", "Wilson", "Davies", "Evans", "Thomas", "Roberts", "Walker"];
const DOMAINS = ["example.com", "mail.test", "demo.io", "sample.dev"];
const COMPANIES = ["Acme Corp", "Globex", "Initech", "Umbrella", "Stark Industries"];
const STREETS = ["Main St", "Oak Ave", "Maple Rd", "Cedar Ln", "Pine Dr"];
const CITIES = ["Springfield", "Riverdale", "Fairview", "Madison", "Georgetown"];

function pick<T>(items: T[]): T {
  return items[crypto.getRandomValues(new Uint32Array(1))[0] % items.length];
}

export function generateFakeData(count: number, type: "person" | "company" | "address" | "mixed"): TransformResult {
  const n = Math.max(1, Math.min(count, 50));
  const rows: Record<string, string>[] = [];

  for (let i = 0; i < n; i++) {
    const first = pick(FIRST);
    const last = pick(LAST);
    switch (type) {
      case "person":
        rows.push({
          id: crypto.randomUUID(),
          name: `${first} ${last}`,
          email: `${first.toLowerCase()}.${last.toLowerCase()}@${pick(DOMAINS)}`,
          phone: `+1-555-${String(Math.floor(Math.random() * 9000) + 1000)}`,
        });
        break;
      case "company":
        rows.push({
          id: crypto.randomUUID(),
          company: pick(COMPANIES),
          domain: pick(DOMAINS),
          industry: pick(["SaaS", "Finance", "Healthcare", "Retail"]),
        });
        break;
      case "address":
        rows.push({
          street: `${Math.floor(Math.random() * 9999) + 1} ${pick(STREETS)}`,
          city: pick(CITIES),
          zip: String(Math.floor(Math.random() * 90000) + 10000),
          country: "US",
        });
        break;
      default:
        rows.push({
          id: crypto.randomUUID(),
          name: `${first} ${last}`,
          email: `${first.toLowerCase()}@${pick(DOMAINS)}`,
          company: pick(COMPANIES),
        });
    }
  }

  return {
    output: JSON.stringify(rows, null, 2),
    debug: { message: `Generated ${n} ${type} record(s)` },
  };
}
