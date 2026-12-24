// GitHub Pages serves the site from a sub-path; local dev serves it from "/".
const basePath =
  process.env.NODE_ENV === "production" ? "/envorca-website" : "";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  assetPrefix: basePath ? `${basePath}/` : undefined,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  images: { unoptimized: true },
};

export default nextConfig;
