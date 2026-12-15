import formidable from "formidable";
import fs from "fs";
import os from "os";
import path from "path";
import { requireAdminAuth } from "@/lib/auth";
import {
  isCloudinaryConfigured,
  persistToLocalCataloguesDir,
  uploadToCloudinary,
} from "@/lib/uploadStorage";

export const config = {
  api: {
    bodyParser: false,
  },
};

const ALLOWED_IMAGE_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const ALLOWED_IMAGE_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB

const ALLOWED_PDF_EXTS = new Set([".pdf"]);
const ALLOWED_PDF_MIMES = new Set(["application/pdf"]);
const MAX_PDF_SIZE = 20 * 1024 * 1024; // 20MB

function hasPdfMagicBytes(filePath) {
  try {
    const fd = fs.openSync(filePath, "r");
    const buffer = Buffer.alloc(5);
    fs.readSync(fd, buffer, 0, 5, 0);
    fs.closeSync(fd);
    return buffer.toString("ascii") === "%PDF-";
  } catch {
    return false;
  }
}

function cleanupTemp(filePath) {
  try {
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch {}
}

async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, message: "Method not allowed" });
  }

  const form = formidable({
    uploadDir: os.tmpdir(),
    keepExtensions: false,
    maxFileSize: MAX_PDF_SIZE,
    multiples: false,
  });

  form.parse(req, async (err, fields, files) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || "Failed to process uploaded file.",
      });
    }

    const kindField = Array.isArray(fields.kind) ? fields.kind[0] : fields.kind;
    const kind = kindField === "pdf" ? "pdf" : "image";

    const fileItem = files.file ? (Array.isArray(files.file) ? files.file[0] : files.file) : null;
    if (!fileItem) {
      return res.status(400).json({ success: false, message: "No file was received." });
    }

    const originalName = fileItem.originalFilename || (kind === "pdf" ? "catalogue.pdf" : "cover.jpg");
    const ext = path.extname(originalName).toLowerCase();
    const mimeType = fileItem.mimetype || "";

    if (kind === "image") {
      if (!ALLOWED_IMAGE_EXTS.has(ext) || (mimeType && !ALLOWED_IMAGE_MIMES.has(mimeType))) {
        cleanupTemp(fileItem.filepath);
        return res.status(400).json({
          success: false,
          message: "Invalid cover image format. Allowed formats: JPG, JPEG, PNG, WEBP.",
        });
      }
      if (fileItem.size > MAX_IMAGE_SIZE) {
        cleanupTemp(fileItem.filepath);
        return res.status(400).json({
          success: false,
          message: "Cover image exceeds the 5MB size limit.",
        });
      }
    } else {
      if (!ALLOWED_PDF_EXTS.has(ext) || (mimeType && !ALLOWED_PDF_MIMES.has(mimeType))) {
        cleanupTemp(fileItem.filepath);
        return res.status(400).json({
          success: false,
          message: "Invalid document format. Only PDF files are permitted.",
        });
      }
      if (!hasPdfMagicBytes(fileItem.filepath)) {
        cleanupTemp(fileItem.filepath);
        return res.status(400).json({
          success: false,
          message: "The uploaded file does not appear to be a valid PDF document.",
        });
      }
      if (fileItem.size > MAX_PDF_SIZE) {
        cleanupTemp(fileItem.filepath);
        return res.status(400).json({
          success: false,
          message: "PDF catalogue exceeds the 20MB size limit.",
        });
      }
    }

    try {
      let result;
      if (isCloudinaryConfigured()) {
        result = await uploadToCloudinary(fileItem.filepath, {
          folder: kind === "pdf" ? "auronova/catalogues/pdfs" : "auronova/catalogues/covers",
          resourceType: kind === "pdf" ? "raw" : "image",
          originalName,
          mimeType,
        });
        cleanupTemp(fileItem.filepath);
      } else {
        result = persistToLocalCataloguesDir(fileItem.filepath, originalName, ext);
      }

      return res.status(200).json({
        success: true,
        url: result.url,
        fileName: originalName,
        storedFileName: result.fileName,
        storage: result.storage,
        size: result.size,
        warning:
          result.storage === "local"
            ? "Saved to local server storage. Configure CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET for persistent cloud storage."
            : null,
      });
    } catch (uploadErr) {
      cleanupTemp(fileItem.filepath);
      console.error("[Catalogue Upload Error]:", uploadErr);
      return res.status(500).json({
        success: false,
        message: uploadErr.message || "Failed to persist uploaded file.",
      });
    }
  });
}

export default requireAdminAuth(handler);
