import { apiError, apiSuccess } from "@/lib/api/response";
import { getToolBySlug } from "@/features/tools/registry/tools";
import { toPublicTool } from "@/features/tools/shared/public-tool";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export const dynamic = "force-static";
export const revalidate = 3600;

export async function GET(_request: Request, context: RouteContext) {
  const { slug } = await context.params;
  const tool = getToolBySlug(slug);

  if (!tool) {
    return apiError("Tool not found", 404, "TOOL_NOT_FOUND");
  }

  return apiSuccess(toPublicTool(tool));
}
