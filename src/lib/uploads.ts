import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

const MAX_BYTES = 8 * 1024 * 1024;

const ALLOWED = new Map<string, string>([
  ["image/jpeg", "jpg"],
  ["image/jpg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
  ["application/pdf", "pdf"],
  [
    "application/msword",
    "doc",
  ],
  [
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "docx",
  ],
  ["text/plain", "txt"],
]);

export type SavedUpload = {
  fileName: string;
  fileUrl: string;
  mimeType: string;
  sizeBytes: number;
};

export function isInlineViewable(mimeType: string) {
  return (
    mimeType.startsWith("image/") ||
    mimeType === "application/pdf" ||
    mimeType === "text/plain"
  );
}

export async function saveUploadedFile(
  file: File,
  folder = "jobs",
): Promise<SavedUpload> {
  if (!(file instanceof File) || file.size === 0) {
    throw new Error("Empty file");
  }
  if (file.size > MAX_BYTES) {
    throw new Error("Each file must be 8MB or smaller");
  }

  const mime = file.type || "application/octet-stream";
  let ext = ALLOWED.get(mime);
  if (!ext) {
    const fromName = file.name.split(".").pop()?.toLowerCase();
    if (fromName === "doc") ext = "doc";
    else if (fromName === "docx") ext = "docx";
    else if (fromName === "pdf") ext = "pdf";
    else if (fromName === "txt") ext = "txt";
    else if (fromName === "jpg" || fromName === "jpeg") ext = "jpg";
    else if (fromName === "png") ext = "png";
    else if (fromName === "webp") ext = "webp";
    else if (fromName === "gif") ext = "gif";
  }
  if (!ext) {
    throw new Error("Allowed: PDF, Word (.doc/.docx), JPG, PNG, WebP, GIF, TXT");
  }

  const now = new Date();
  const dirRel = path.join(
    "uploads",
    folder,
    String(now.getFullYear()),
    String(now.getMonth() + 1).padStart(2, "0"),
  );
  const filename = `${randomUUID()}.${ext}`;
  const absDir = path.join(process.cwd(), "public", dirRel);
  await mkdir(absDir, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(absDir, filename), buffer);

  return {
    fileName: file.name || filename,
    fileUrl: `/${dirRel}/${filename}`.replace(/\\/g, "/"),
    mimeType: mime,
    sizeBytes: file.size,
  };
}

export async function saveUploadedFiles(files: File[], folder = "jobs") {
  const saved: SavedUpload[] = [];
  for (const file of files) {
    if (!(file instanceof File) || file.size === 0) continue;
    saved.push(await saveUploadedFile(file, folder));
  }
  return saved;
}
