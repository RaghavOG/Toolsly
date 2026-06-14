import { apiSuccess } from "@/lib/api/response";
import { siteConfig } from "@/lib/config/site";

export const dynamic = "force-static";
export const revalidate = 3600;

export async function GET() {
  return apiSuccess({
    status: "ok",
    service: siteConfig.name,
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  });
}
