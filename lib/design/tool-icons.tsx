import {
  Binary,
  Braces,
  Code2,
  Fingerprint,
  GitCompare,
  Hash,
  Image,
  KeyRound,
  Link2,
  Lock,
  Regex,
  Shield,
  Sparkles,
  Table2,
  Type,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { ToolCategoryId } from "@/features/tools/types";

export const categoryIcons: Record<ToolCategoryId, LucideIcon> = {
  developer: Code2,
  encoding: Binary,
  text: Type,
  security: Shield,
  productivity: Wrench,
};

const toolIconMap: Record<string, LucideIcon> = {
  "json-formatter": Braces,
  "json-validator": Braces,
  "json-compare": GitCompare,
  base64: Binary,
  "url-encode": Link2,
  "jwt-decoder": KeyRound,
  "uuid-generator": Fingerprint,
  "regex-tester": Regex,
  "word-counter": Type,
  "password-generator": Lock,
  "hash-generator": Hash,
  "image-compressor": Image,
  "csv-viewer": Table2,
};

export function getToolIcon(slug: string): LucideIcon {
  return toolIconMap[slug] ?? Sparkles;
}
