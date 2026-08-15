import { siteConfig } from "@/lib/config/site";

/** Build an absolute URL from a site-relative path. */
export function absoluteUrl(path = ""): string {
  const base = siteConfig.url.replace(/\/+$/, "");
  if (!path || path === "/") return base;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalizedPath.replace(/\/+$/, "")}`;
}

/** Canonical URL for a page path (always trailing-slash-free). */
export function canonicalUrl(path = "/"): string {
  if (path === "" || path === "/") return siteConfig.url.replace(/\/+$/, "");
  return absoluteUrl(path);
}
