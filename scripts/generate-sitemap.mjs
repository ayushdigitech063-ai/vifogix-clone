import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const routesFile = path.join(rootDir, "src", "routes", "index.jsx");
const outFile = path.join(rootDir, "public", "sitemap.xml");

const SITE_URL = (process.env.VITE_SITE_URL || "https://guestpostservice4u.com").replace(/\/+$/, "");

const source = fs.readFileSync(routesFile, "utf8");

// Extract static public routes under MainLayout (between `element: <MainLayout />` and `BuyerProtectedRoute`)
const mainBlockMatch = source.match(/element:\s*<MainLayout\s*\/>[\s\S]*?(?=element:\s*<BuyerProtectedRoute)/);
const mainBlock = mainBlockMatch ? mainBlockMatch[0] : source;

const routes = new Set(["/"]);
const pathRegex = /path:\s*["']([^"']+)["']/g;
let match;
while ((match = pathRegex.exec(mainBlock)) !== null) {
  const rawPath = match[1].trim();
  if (!rawPath || rawPath === "*" || rawPath.includes(":")) continue;
  const normalized = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;
  routes.add(normalized);
}

const today = new Date().toISOString().split("T")[0];
const urls = [...routes]
  .map((route) => {
    const priority = route === "/" ? "1.0" : "0.8";
    return `  <url>\n    <loc>${SITE_URL}${route}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
  })
  .join("\n");

const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, xml, "utf8");
console.log(`Generated sitemap.xml with ${routes.size} URLs at ${outFile}`);
