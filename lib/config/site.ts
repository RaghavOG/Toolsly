export const siteConfig = {
  name: process.env.NEXT_PUBLIC_APP_NAME ?? "Toolsly",
  description:
    "A local-first developer utility workspace. Fast, private tools that run entirely in your browser.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  icon: "/toolsly-icon.png",
  ogImage: "/toolsly-icon.png",
  author: {
    name: "Raghav Singla",
    githubUsername: "RaghavOG",
  },
  links: {
    github: "https://github.com/RaghavOG/Toolsly",
    linkedin: "https://www.linkedin.com/in/singlaraghav",
    authorGithub: "https://github.com/RaghavOG",
  },
} as const;

export type SiteConfig = typeof siteConfig;
