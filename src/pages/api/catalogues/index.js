import { getCatalogues } from "@/lib/dataService";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ success: false, message: "Method not allowed" });
  }

  try {
    const catalogues = await getCatalogues(true);
    res.setHeader("Cache-Control", "public, s-maxage=10, stale-while-revalidate=59");
    return res.status(200).json({ success: true, catalogues });
  } catch (e) {
    return res.status(500).json({ success: false, message: e.message || "Failed to load catalogues." });
  }
}
