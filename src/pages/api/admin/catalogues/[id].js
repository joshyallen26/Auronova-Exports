import { requireAdminAuth } from "@/lib/auth";
import { getCatalogueByIdOrSlug, saveCatalogue, deleteCatalogue } from "@/lib/dataService";

async function handler(req, res) {
  const { id } = req.query;

  if (req.method === "GET") {
    try {
      const catalogue = await getCatalogueByIdOrSlug(id, false);
      if (!catalogue) {
        return res.status(404).json({ success: false, message: "Catalogue not found." });
      }
      return res.status(200).json({ success: true, catalogue });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message || "Failed to load catalogue." });
    }
  }

  if (req.method === "PUT") {
    const existing = await getCatalogueByIdOrSlug(id, false);
    if (!existing) {
      return res.status(404).json({ success: false, message: "Catalogue not found." });
    }

    const merged = {
      ...existing,
      ...req.body,
      _id: existing._id,
    };

    if (!merged.title || !String(merged.title).trim()) {
      return res.status(400).json({ success: false, message: "Catalogue title is required." });
    }
    if (!merged.shortDescription || !String(merged.shortDescription).trim()) {
      return res.status(400).json({ success: false, message: "Short description is required." });
    }
    if (!merged.coverImage || !String(merged.coverImage).trim()) {
      return res.status(400).json({ success: false, message: "A catalogue cover image is required." });
    }

    try {
      const saved = await saveCatalogue(merged);
      return res.status(200).json({
        success: true,
        message: "Catalogue updated successfully.",
        catalogue: saved,
      });
    } catch (e) {
      if (e.code === "DUPLICATE_SLUG") {
        return res.status(409).json({ success: false, message: e.message });
      }
      if (e.code === "INVALID_SLUG") {
        return res.status(400).json({ success: false, message: e.message });
      }
      return res.status(500).json({ success: false, message: e.message || "Failed to update catalogue." });
    }
  }

  if (req.method === "DELETE") {
    try {
      const existing = await getCatalogueByIdOrSlug(id, false);
      if (!existing) {
        return res.status(404).json({ success: false, message: "Catalogue not found." });
      }
      // Deletes ONLY the catalogue document; associated products remain intact
      await deleteCatalogue(existing._id || id);
      return res.status(200).json({
        success: true,
        message: "Catalogue deleted successfully. Associated products remain intact.",
      });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message || "Failed to delete catalogue." });
    }
  }

  return res.status(405).json({ success: false, message: "Method not allowed" });
}

export default requireAdminAuth(handler);
