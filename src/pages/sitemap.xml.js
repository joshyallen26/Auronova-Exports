import fs from "fs";
import path from "path";
import { getAllContent, getCatalogues, getPorts, getProducts } from "@/lib/dataService";
import { getCanonicalSiteUrl } from "@/lib/env";

function toIsoDate(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().split("T")[0];
}

function getFileModifiedDate(relativePagePath) {
  try {
    const fullPath = path.join(process.cwd(), "src", "pages", relativePagePath);
    const stats = fs.statSync(fullPath);
    return toIsoDate(stats.mtime);
  } catch {
    return null;
  }
}

function getLatestDate(...dates) {
  const validTimestamps = dates
    .map((d) => (d ? new Date(d).getTime() : NaN))
    .filter((ts) => !Number.isNaN(ts));

  if (validTimestamps.length === 0) {
    return null;
  }
  return new Date(Math.max(...validTimestamps)).toISOString().split("T")[0];
}

export async function getServerSideProps({ res }) {
  const baseUrl = getCanonicalSiteUrl();

  let products = [];
  let catalogues = [];
  let ports = [];
  let contentMap = {};

  try {
    [products, catalogues, ports, contentMap] = await Promise.all([
      getProducts(true),
      getCatalogues(true),
      getPorts(true),
      getAllContent(),
    ]);
  } catch {
    // Fallback gracefully to file modification timestamps
  }

  const latestProductDate = getLatestDate(...(products || []).map((p) => p?.updatedAt));
  const latestPortDate = getLatestDate(...(ports || []).map((p) => p?.updatedAt));

  const publicRoutes = [
    {
      path: "/",
      pageFile: "index.jsx",
      cmsDates: [contentMap?.homepage?.updatedAt, latestProductDate],
      changefreq: "weekly",
      priority: "1.0",
    },
    {
      path: "/about",
      pageFile: "about.jsx",
      cmsDates: [contentMap?.about?.updatedAt],
      changefreq: "monthly",
      priority: "0.8",
    },
    {
      path: "/products",
      pageFile: "products.jsx",
      cmsDates: [latestProductDate],
      changefreq: "weekly",
      priority: "0.9",
    },
    {
      path: "/sourcing",
      pageFile: "sourcing.jsx",
      cmsDates: [contentMap?.sourcing?.updatedAt],
      changefreq: "monthly",
      priority: "0.8",
    },
    {
      path: "/shipping",
      pageFile: "shipping.jsx",
      cmsDates: [contentMap?.shipping?.updatedAt, latestPortDate],
      changefreq: "monthly",
      priority: "0.8",
    },
    {
      path: "/certifications",
      pageFile: "certifications.jsx",
      cmsDates: [contentMap?.credentials?.updatedAt],
      changefreq: "monthly",
      priority: "0.8",
    },
    {
      path: "/faq",
      pageFile: "faq.jsx",
      cmsDates: [contentMap?.faq?.updatedAt],
      changefreq: "monthly",
      priority: "0.7",
    },
    {
      path: "/contact",
      pageFile: "contact.jsx",
      cmsDates: [contentMap?.contact?.updatedAt],
      changefreq: "monthly",
      priority: "0.9",
    },
    {
      path: "/privacy-policy",
      pageFile: "privacy-policy.jsx",
      cmsDates: [contentMap?.privacy?.updatedAt],
      changefreq: "yearly",
      priority: "0.5",
    },
    {
      path: "/terms",
      pageFile: "terms.jsx",
      cmsDates: [contentMap?.terms?.updatedAt],
      changefreq: "yearly",
      priority: "0.5",
    },
    {
      path: "/shipping-policy",
      pageFile: "shipping-policy.jsx",
      cmsDates: [contentMap?.shippingPolicy?.updatedAt],
      changefreq: "yearly",
      priority: "0.6",
    },
  ];

  // Ensure canonical URLs without duplicates or trailing slashes on subpaths
  const seen = new Set();
  const entries = [];

  for (const route of publicRoutes) {
    const loc = route.path === "/" ? `${baseUrl}/` : `${baseUrl}${route.path}`;
    if (seen.has(loc)) continue;
    seen.add(loc);

    const fileDate = getFileModifiedDate(route.pageFile);
    const lastmod = getLatestDate(fileDate, ...(route.cmsDates || []));

    entries.push({
      loc,
      lastmod,
      changefreq: route.changefreq,
      priority: route.priority,
    });
  }

  // Include published catalogue detail pages
  for (const cat of catalogues || []) {
    if (!cat?.slug || cat.status !== "published") continue;
    const loc = `${baseUrl}/catalogues/${cat.slug}`;
    if (seen.has(loc)) continue;
    seen.add(loc);

    entries.push({
      loc,
      lastmod: toIsoDate(cat.updatedAt || cat.createdAt),
      changefreq: "weekly",
      priority: "0.8",
    });
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (entry) => `  <url>
    <loc>${entry.loc}</loc>${
      entry.lastmod ? `\n    <lastmod>${entry.lastmod}</lastmod>` : ""
    }
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

  res.statusCode = 200;
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=59");
  res.write(xml);
  res.end();

  return { props: {} };
}

export default function SitemapXml() {
  return null;
}
