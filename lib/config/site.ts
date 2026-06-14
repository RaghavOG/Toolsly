export const siteConfig = {
  name: process.env.NEXT_PUBLIC_APP_NAME ?? "Toolsly",
  description:
    "A local-first developer utility workspace. Fast, private tools that run entirely in your browser.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  ogImage: "/og.png",
  links: {
    github: "https://github.com/toolsly/toolsly",
  },
} as const;

export type SiteConfig = typeof siteConfig;
