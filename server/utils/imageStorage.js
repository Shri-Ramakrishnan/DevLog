import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { uploadToCloudinary } from "./cloudinary.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsRoot = path.resolve(__dirname, "..", "uploads");

const mimeExtensions = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/gif": ".gif",
  "image/webp": ".webp",
  "image/svg+xml": ".svg",
  "image/avif": ".avif",
};

export const isCloudinaryConfigured = () =>
  [
    process.env.CLOUDINARY_CLOUD_NAME,
    process.env.CLOUDINARY_API_KEY,
    process.env.CLOUDINARY_API_SECRET,
  ].every((value) => typeof value === "string" && value.trim().length > 0);

const normalizeFolderSegments = (folder) =>
  String(folder || "")
    .split("/")
    .map((segment) => segment.trim())
    .filter(Boolean);

const getFileExtension = (file) => {
  const originalExtension = path.extname(file.originalname || "").toLowerCase();

  if (originalExtension) {
    return originalExtension;
  }

  return mimeExtensions[file.mimetype] || ".bin";
};

const getAssetBaseUrl = (req) => `${req.protocol}://${req.get("host")}`;

export const saveImageLocally = async (file, folder, req) => {
  const folderSegments = normalizeFolderSegments(folder);
  const extension = getFileExtension(file);
  const filename = `${randomUUID()}${extension}`;
  const targetDirectory = path.join(uploadsRoot, ...folderSegments);
  const relativePath = path.posix.join(...folderSegments, filename);

  await fs.mkdir(targetDirectory, { recursive: true });
  await fs.writeFile(path.join(targetDirectory, filename), file.buffer);

  return {
    url: `${getAssetBaseUrl(req)}/uploads/${relativePath}`,
    publicId: `local:${relativePath}`,
  };
};

export const storeImageAsset = async (file, folder, req) => {
  if (!file) {
    return { url: "", publicId: "" };
  }

  if (isCloudinaryConfigured()) {
    try {
      const uploaded = await uploadToCloudinary(file.buffer, folder);
      return {
        url: uploaded.secure_url,
        publicId: uploaded.public_id,
      };
    } catch (error) {
      console.error(`Cloudinary upload failed for ${folder}:`, error.message);
    }
  }

  return saveImageLocally(file, folder, req);
};
