import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  devIndicators: false,
  serverExternalPackages: [
    "jsdom",
    "@huggingface/transformers",
    "onnxruntime-node",
  ],
  outputFileTracingIncludes: {
    "/*": ["./node_modules/onnxruntime-node/bin/napi-v3/linux/**/*"],
  },
};

export default nextConfig;
