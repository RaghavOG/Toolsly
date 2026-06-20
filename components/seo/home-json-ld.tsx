import { getPopularTools } from "@/features/tools/registry";
import {
  buildHomeFaqSchema,
  buildItemListSchema,
} from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/json-ld";

export function HomeJsonLd() {
  const popularTools = getPopularTools();

  return (
    <>
      <JsonLd
        data={buildItemListSchema(
          "Popular developer tools",
          "Frequently used free browser-local developer utilities on Toolsly.",
          popularTools,
        )}
      />
      <JsonLd data={buildHomeFaqSchema()} />
    </>
  );
}
