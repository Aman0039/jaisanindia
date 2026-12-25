import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

/** Pages are static, so inline framework scripts are allowed rather than nonced (nonces force dynamic rendering). */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${isDev ? " ws:" : ""}`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  // Every route is prerendered. Cache Components would keep hidden routes mounted,
  // which fights the WebGL hero and scroll scenes, so it stays off.
  cacheComponents: false,
  poweredByHeader: false,
  devIndicators: false,
  images: { formats: ["image/avif", "image/webp"], qualities: [75, 85] },
  turbopack: {
    root: __dirname,
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
  async redirects() {
    return [
      { source: "/companies", destination: "/#companies", permanent: false },
      { source: "/companies/jaisan-india", destination: "/about", permanent: false },
      // Addresses of the first, single brochure.
      { source: "/brochure/print", destination: "/brochure", permanent: true },
      { source: "/swarajya-brochure.pdf", destination: "/brochures/Swarajya-Industries-Brochure.pdf", permanent: true },
      // The PDFs' first names.
      { source: "/brochures/jaisan-india.pdf", destination: "/brochures/Jaisan-India-Brochure.pdf", permanent: true },
      { source: "/brochures/swarajya-industries.pdf", destination: "/brochures/Swarajya-Industries-Brochure.pdf", permanent: true },
      { source: "/brochures/parashar-colour-chem.pdf", destination: "/brochures/Parashar-Colour-Chem-Brochure.pdf", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        ],
      },
      ...["/renders/:path*", "/hero-poster.webp", "/hero-poster-mobile.webp"].map((source) => ({ source, headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] })),
    ];
  },
};

export default nextConfig;
