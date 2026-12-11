import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // 글쓰기 사진 업로드(브라우저에서 줄인 뒤 보냄). Vercel 함수 요청 한도 4.5MB 안쪽으로 둔다.
  experimental: { serverActions: { bodySizeLimit: '4mb' } },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
