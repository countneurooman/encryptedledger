/** @type {import('next').NextConfig} */
function normalizeBasePath(path) {
  if (!path || path === "/") return "";
  const withoutTrailing = path.replace(/\/+$/, "");
  return withoutTrailing.startsWith("/") ? withoutTrailing : `/${withoutTrailing}`;
}

const basePath = normalizeBasePath(process.env.NEXT_PUBLIC_BASE_PATH || process.env.BASE_PATH || "");
const assetPrefix = basePath ? `${basePath}/` : "";

const nextConfig = {
  reactStrictMode: false,
  output: "export",
  basePath,
  assetPrefix,
  trailingSlash: true,
  images: { unoptimized: true },
  experimental: {},
};

export default nextConfig;
