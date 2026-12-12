import type { NextConfig } from "next";
import { apiBase } from "./lib/config";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // 글쓰기 사진 업로드(브라우저에서 줄인 뒤 보냄). Vercel 함수 요청 한도 4.5MB 안쪽으로 둔다.
  // proxy.ts가 있으면 본문을 10MB까지만 넘기므로 1:1 문의 요청 한도(seesaw-api 250MB)에 맞춘다.
  experimental: { serverActions: { bodySizeLimit: '4mb' }, proxyClientMaxBodySize: '250mb' },
  // 1:1 문의는 큰 첨부파일(동영상 200MB)을 받으므로 함수를 거치지 않고 seesaw-api로 바로 넘긴다.
  // 로그인 쿠키(SEESAW_ACCESS_TOKEN)는 함께 전달되고 API가 확인한다.
  rewrites: async () => [{ source: '/api/helpdesk-tickets', destination: `${apiBase}/helpdesk-tickets` }],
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
