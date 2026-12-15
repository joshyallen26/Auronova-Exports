import { getCatalogueByIdOrSlug } from "@/lib/dataService";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ success: false, message: "Method not allowed" });
  }

  const { slug } = req.query;
  try {
    const catalogue = await getCatalogueByIdOrSlug(slug, true);
    if (!catalogue) {
      return res.status(404).json({ success: false, message: "Catalogue not found." });
    }
    res.setHeader("Cache-Control", "public, s-maxage=10, stale-while-revalidate=59");
    return res.status(200).json({ success: true, catalogue });
  } catch (e) {
    return res.status(500).json({ success: false, message: e.message || "Failed to load catalogue." });
  }
}
