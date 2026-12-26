import type { NextConfig } from "next";

const isGithubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "export",
  trailingSlash: true,
  basePath: isGithubPages ? "/qizheng-siyu-studio" : "",
  assetPrefix: isGithubPages ? "/qizheng-siyu-studio/" : undefined,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
