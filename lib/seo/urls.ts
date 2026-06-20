import { siteConfig } from "@/lib/config/site";

/** Build an absolute URL from a site-relative path. Change `NEXT_PUBLIC_APP_URL` to switch domains. */
export function absoluteUrl(path = ""): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${siteConfig.url}${normalizedPath === "/" ? "" : normalizedPath}`;
}

/** Canonical URL for a page path (always trailing-slash-free). */
export function canonicalUrl(path = "/"): string {
  if (path === "" || path === "/") return siteConfig.url;
  return absoluteUrl(path.replace(/\/+$/, ""));
}
