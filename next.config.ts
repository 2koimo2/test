import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // 어드민에서 업로드한 이미지 (Vercel Blob)
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
      // YouTube 자동 썸네일
      { protocol: "https", hostname: "i.ytimg.com" },
    ],
  },
};

export default nextConfig;
