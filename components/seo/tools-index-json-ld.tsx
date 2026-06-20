import { availableTools } from "@/features/tools/registry";
import { buildCollectionPageSchema } from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/json-ld";

export function ToolsIndexJsonLd() {
  return (
    <JsonLd
      data={buildCollectionPageSchema(
        "Free Online Developer Tools",
        "Browse free browser-local developer utilities on Toolsly.",
        "/tools",
        availableTools,
      )}
    />
  );
}
