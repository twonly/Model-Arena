import type { NextConfig } from "next";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = dirname(fileURLToPath(import.meta.url));
const nextConfig: NextConfig = {
  async rewrites() {
    // Local public files win; deployed media is read from the private Railway bucket.
    const creativeAssets = [{
      // shortcut: original files are unavailable locally; migrate this batch when recovered.
      source: "/evaluations/kimi-vs-minimax-open-topic/:path*",
      destination: "https://ymgfejbgkctriczbcvxc.supabase.co/storage/v1/object/public/tokrace-creative-evaluations-20261027/kimi-vs-minimax-open-topic-763c1736f1691f0e/:path*",
    }, ...["evaluations", "articles"].map((section) => ({
      source: `/${section}/:path*`,
      destination: `/api/evaluation-assets/${section}/:path*`,
    }))];
    // Railway serves the app; the original Vercel project collects analytics.
    if (process.env.VERCEL === "1") return creativeAssets;
    return [...creativeAssets, ...["insights", "speed-insights"].map((service) => ({
      source: `/_vercel/${service}/:path*`,
      destination: `https://model-arena-azure.vercel.app/_vercel/${service}/:path*`,
    }))];
  },
  async redirects() {
    return [{
      source: "/:path*",
      has: [{ type: "host", value: "tokrace.com" }],
      destination: "https://www.tokrace.com/:path*",
      permanent: true,
    }];
  },
  async headers() {
    return process.env.TOKRACE_BETA === "1"
      ? [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }]
      : [];
  },
  turbopack: {
    root: projectRoot,
  },
  // 允许用 127.0.0.1 访问 dev server（Next 16 默认只放行 localhost，
  // 否则 JS/HMR 被拦截，页面只剩静态 HTML、按钮全部失效）。
  // 如需手机/局域网访问，把你的内网 IP 加进来，如 "192.168.1.100"。
  allowedDevOrigins: ["127.0.0.1"],
};

export default nextConfig;
