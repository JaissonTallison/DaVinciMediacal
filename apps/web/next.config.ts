import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Usado só no build da imagem Docker (ver deploy/Dockerfile).
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
};

export default nextConfig;
