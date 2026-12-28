import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export",
  transpilePackages: ["@purrphect/web"],
  images: { unoptimized: true },
};

export default config;
