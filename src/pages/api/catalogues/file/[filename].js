import fs from "fs";
import path from "path";

const MIME_MAP = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".pdf": "application/pdf",
};

export default function handler(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    return res.status(405).json({ success: false, message: "Method not allowed" });
  }

  const rawName = Array.isArray(req.query.filename)
    ? req.query.filename[0]
    : req.query.filename;

  if (!rawName || typeof rawName !== "string") {
    return res.status(400).json({ success: false, message: "Filename is required." });
  }

  // Prevent path traversal attacks
  const safeName = path.basename(rawName);
  const ext = path.extname(safeName).toLowerCase();
  const contentType = MIME_MAP[ext];

  if (!contentType) {
    return res.status(400).json({ success: false, message: "Unsupported file type." });
  }

  const uploadDir = path.join(process.cwd(), "public", "uploads", "catalogues");
  const filePath = path.join(uploadDir, safeName);

  if (!filePath.startsWith(uploadDir) || !fs.existsSync(filePath)) {
    return res.status(404).json({ success: false, message: "File not found." });
  }

  try {
    const stat = fs.statSync(filePath);
    res.setHeader("Content-Type", contentType);
    res.setHeader("Content-Length", stat.size);
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    res.setHeader("X-Content-Type-Options", "nosniff");

    if (ext === ".pdf" && req.query.download === "1") {
      res.setHeader("Content-Disposition", `attachment; filename="${safeName}"`);
    } else if (ext === ".pdf") {
      res.setHeader("Content-Disposition", `inline; filename="${safeName}"`);
    }

    if (req.method === "HEAD") {
      res.status(200).end();
      return;
    }

    const stream = fs.createReadStream(filePath);
    stream.pipe(res);
  } catch (err) {
    console.error("[Catalogue File Serve Error]:", err.message);
    return res.status(500).json({ success: false, message: "Failed to read file." });
  }
}
