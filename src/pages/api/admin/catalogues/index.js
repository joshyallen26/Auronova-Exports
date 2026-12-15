import { requireAdminAuth } from "@/lib/auth";
import { getCatalogues, saveCatalogue } from "@/lib/dataService";

function validateCataloguePayload(body) {
  const { title, shortDescription, coverImage, pdfUrl, status } = body || {};

  if (!title || !String(title).trim()) {
    return "Catalogue title is required.";
  }
  if (!shortDescription || !String(shortDescription).trim()) {
    return "Short description is required.";
  }
  if (!coverImage || !String(coverImage).trim()) {
    return "A catalogue cover image is required.";
  }
  if (pdfUrl && typeof pdfUrl === "string" && pdfUrl.trim()) {
    const trimmed = pdfUrl.trim();
    if (!trimmed.startsWith("/") && !trimmed.startsWith("https://") && !trimmed.startsWith("http://")) {
      return "PDF URL must be a valid relative path or HTTP(S) URL.";
    }
  }
  if (status && !["published", "draft"].includes(status)) {
    return "Status must be either 'published' or 'draft'.";
  }
  return null;
}

async function handler(req, res) {
  if (req.method === "GET") {
    try {
      const list = await getCatalogues(false);
      return res.status(200).json({ success: true, catalogues: list });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message || "Failed to load catalogues." });
    }
  }

  if (req.method === "POST") {
    const validationError = validateCataloguePayload(req.body);
    if (validationError) {
      return res.status(400).json({ success: false, message: validationError });
    }

    try {
      const saved = await saveCatalogue(req.body);
      return res.status(201).json({
        success: true,
        message: "Catalogue created successfully.",
        catalogue: saved,
      });
    } catch (e) {
      if (e.code === "DUPLICATE_SLUG") {
        return res.status(409).json({ success: false, message: e.message });
      }
      if (e.code === "INVALID_SLUG") {
        return res.status(400).json({ success: false, message: e.message });
      }
      return res.status(500).json({ success: false, message: e.message || "Failed to create catalogue." });
    }
  }

  return res.status(405).json({ success: false, message: "Method not allowed" });
}

export default requireAdminAuth(handler);
