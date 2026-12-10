import { HomeDashboard } from "@/components/home/home-dashboard";
import { HomeJsonLd } from "@/components/seo/home-json-ld";
import { getPopularTools } from "@/features/tools/registry";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata = createPageMetadata({
  title: "Free Online Developer Tools (Local-First & Private)",
  description:
    "70+ free developer tools on toolsly.raghavsingla.tech that run entirely in your browser — JSON formatter, Base64, JWT decoder, UUID generator, regex tester, and more. No uploads, no sign-up, private by design.",
  path: "/",
  keywords: [
    "toolsly.raghavsingla.tech",
    "free online developer tools",
    "browser developer utilities",
    "json formatter online",
    "jwt decoder online",
    "local-first tools",
    "private dev tools",
    "no upload developer tools",
  ],
});

export default function HomePage() {
  const popularTools = getPopularTools();

  return (
    <>
      <HomeJsonLd />
      <HomeDashboard popularTools={popularTools} />
    </>
  );
}
