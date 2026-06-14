import { HomeDashboard } from "@/components/home/home-dashboard";
import { getPopularTools } from "@/features/tools/registry";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata = createPageMetadata({
  title: "Local-first developer utilities",
  description:
    "Fast, private developer tools that run entirely in your browser. Search with Cmd+K, open instantly.",
  path: "/",
  keywords: ["developer tools", "local-first", "browser utilities", "command palette"],
});

export default function HomePage() {
  const popularTools = getPopularTools();

  return <HomeDashboard popularTools={popularTools} />;
}
