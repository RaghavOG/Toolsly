import { ImageResponse } from "next/og";
import { getToolBySlug } from "@/features/tools/registry";
import { getToolSeo } from "@/features/tools/registry/seo";
import { siteConfig } from "@/lib/config/site";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

type ToolOgImageProps = {
  params: Promise<{ slug: string }>;
};

export default async function ToolOpenGraphImage({ params }: ToolOgImageProps) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  const seo = tool ? getToolSeo(tool.slug) : null;
  const title = tool?.name ?? "Developer Tool";
  const subtitle = seo?.metaDescription ?? siteConfig.description;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background: "linear-gradient(135deg, #0a0f1a 0%, #111827 50%, #1e293b 100%)",
          color: "#f8fafc",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "12px",
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "24px",
              fontWeight: 700,
            }}
          >
            T
          </div>
          <span style={{ fontSize: "28px", color: "#94a3b8" }}>{siteConfig.name}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "980px" }}>
          <div style={{ fontSize: "58px", fontWeight: 700, lineHeight: 1.1, letterSpacing: "-0.03em" }}>
            {title}
          </div>
          <div style={{ fontSize: "26px", lineHeight: 1.45, color: "#94a3b8" }}>{subtitle}</div>
        </div>

        <div style={{ display: "flex", gap: "16px", fontSize: "22px", color: "#cbd5e1" }}>
          <span>Free</span>
          <span>·</span>
          <span>Private</span>
          <span>·</span>
          <span>Browser-local</span>
        </div>
      </div>
    ),
    { ...size },
  );
}

export async function generateStaticParams() {
  const { availableTools } = await import("@/features/tools/registry");
  return availableTools.map((tool) => ({ slug: tool.slug }));
}
