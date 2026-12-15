import fs from "fs";
import path from "path";
import crypto from "crypto";

/**
 * Persistent upload helper for Catalogue cover images and PDF documents.
 *
 * Uses Cloudinary REST API (no extra SDK dependency required) when
 * CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET are configured.
 * Falls back cleanly to public/uploads/catalogues/ when Cloudinary is not configured.
 */

export function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

export async function uploadToCloudinary(filePath, { folder, resourceType, originalName, mimeType }) {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  const timestamp = Math.floor(Date.now() / 1000);
  const ext = path.extname(originalName || "").toLowerCase();
  const safeBase = path
    .basename(originalName || "asset", ext)
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 50);

  const publicId = resourceType === "raw"
    ? `${safeBase}-${Date.now()}${ext}`
    : `${safeBase}-${Date.now()}`;

  const paramsToSign = `folder=${folder}&public_id=${publicId}&timestamp=${timestamp}`;
  const signature = crypto
    .createHash("sha1")
    .update(paramsToSign + apiSecret)
    .digest("hex");

  const fileBuffer = fs.readFileSync(filePath);
  const blob = new Blob([fileBuffer], { type: mimeType || "application/octet-stream" });

  const formData = new FormData();
  formData.append("file", blob, originalName || publicId);
  formData.append("api_key", apiKey);
  formData.append("timestamp", String(timestamp));
  formData.append("folder", folder);
  formData.append("public_id", publicId);
  formData.append("signature", signature);

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/${resourceType}/upload`;
  const response = await fetch(endpoint, {
    method: "POST",
    body: formData,
  });

  const data = await response.json();
  if (!response.ok || !data.secure_url) {
    throw new Error(data?.error?.message || "Cloudinary upload failed.");
  }

  return {
    url: data.secure_url,
    fileName: originalName || publicId,
    storage: "cloudinary",
    size: data.bytes || fileBuffer.length,
    publicId: data.public_id,
  };
}

export function persistToLocalCataloguesDir(tempFilePath, originalName, ext) {
  const uploadDir = path.join(process.cwd(), "public", "uploads", "catalogues");
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const randomSuffix = crypto.randomBytes(6).toString("hex");
  const safeBase = path
    .basename(originalName || "catalogue-asset", ext)
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 40);

  const fileName = `cat_${Date.now()}_${randomSuffix}_${safeBase}${ext}`;
  const destinationPath = path.join(uploadDir, fileName);

  // Move file safely across partitions if needed
  try {
    fs.renameSync(tempFilePath, destinationPath);
  } catch {
    fs.copyFileSync(tempFilePath, destinationPath);
    try {
      fs.unlinkSync(tempFilePath);
    } catch {}
  }

  const stats = fs.statSync(destinationPath);

  return {
    url: `/api/catalogues/file/${encodeURIComponent(fileName)}`,
    fileName,
    storage: "local",
    size: stats.size,
  };
}
