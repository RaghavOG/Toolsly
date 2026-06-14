import { NextRequest } from "next/server";
import { apiSuccess } from "@/lib/api/response";
import { toolCategories } from "@/features/tools/registry/categories";
import { searchTools, tools } from "@/features/tools/registry/tools";
import { toPublicTools } from "@/features/tools/shared/public-tool";

export const dynamic = "force-static";
export const revalidate = 3600;

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const query = searchParams.get("q") ?? "";
  const category = searchParams.get("category");

  let filtered = query ? searchTools(query) : tools;
  if (category) {
    filtered = filtered.filter((tool) => tool.category === category);
  }

  return apiSuccess({
    total: filtered.length,
    categories: toolCategories,
    tools: toPublicTools(filtered),
  });
}
