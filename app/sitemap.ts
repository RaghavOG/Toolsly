import type { MetadataRoute } from "next";
import { availableTools, toolCategories } from "@/features/tools/registry";
import { absoluteUrl, canonicalUrl } from "@/lib/seo/urls";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: canonicalUrl("/"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: absoluteUrl("/tools"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95,
    },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = toolCategories.map((category) => ({
    url: absoluteUrl(`/tools/category/${category.id}`),
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.85,
  }));

  const toolRoutes: MetadataRoute.Sitemap = availableTools.map((tool) => ({
    url: absoluteUrl(`/tools/${tool.slug}`),
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: tool.featured ? 0.9 : 0.8,
  }));

  return [...staticRoutes, ...categoryRoutes, ...toolRoutes];
}
