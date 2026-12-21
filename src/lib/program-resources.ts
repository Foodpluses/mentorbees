export const RESOURCE_KINDS = [
  { value: "youtube", label: "YouTube video" },
  { value: "vimeo", label: "Vimeo video" },
  { value: "video", label: "Uploaded video" },
  { value: "pdf", label: "PDF" },
  { value: "document", label: "Document / slides" },
  { value: "image", label: "Image" },
  { value: "link", label: "External link" },
  { value: "note", label: "Note" },
] as const;

export type ProgramResourceView = {
  id: string;
  title: string;
  kind: string;
  url: string | null;
  fileName: string | null;
  mimeType: string | null;
  sizeBytes: number | null;
  notes: string | null;
  sessionLabel: string | null;
  accessMode: string;
  visibility: string;
  published: boolean;
  sortOrder: number;
};

export function youtubeEmbed(url: string): string | null {
  try {
    const u = new URL(url);
    let id = "";
    if (u.hostname.includes("youtu.be")) id = u.pathname.slice(1);
    else if (u.pathname.startsWith("/embed/")) id = u.pathname.split("/")[2] || "";
    else if (u.pathname.startsWith("/shorts/")) id = u.pathname.split("/")[2] || "";
    else id = u.searchParams.get("v") || "";
    if (!/^[\w-]{6,}$/.test(id)) return null;
    return `https://www.youtube-nocookie.com/embed/${id}`;
  } catch {
    return null;
  }
}

export function vimeoEmbed(url: string): string | null {
  try {
    const u = new URL(url);
    if (!u.hostname.includes("vimeo.com")) return null;
    const parts = u.pathname.split("/").filter(Boolean);
    const id = parts.find((p) => /^\d+$/.test(p));
    if (!id) return null;
    const hashIndex = parts.indexOf(id) + 1;
    const hash = parts[hashIndex] && /^[a-zA-Z0-9]+$/.test(parts[hashIndex]) ? parts[hashIndex] : u.searchParams.get("h");
    return `https://player.vimeo.com/video/${id}${hash ? `?h=${hash}` : ""}`;
  } catch {
    return null;
  }
}

export function googleEmbed(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname === "docs.google.com") {
      if (u.pathname.includes("/presentation/")) {
        return url.replace(/\/(edit|pub).*$/, "/embed");
      }
      return url.replace(/\/edit.*$/, "/preview");
    }
    if (u.hostname === "drive.google.com" && u.pathname.includes("/file/d/")) {
      return url.replace(/\/view.*$/, "/preview");
    }
    return null;
  } catch {
    return null;
  }
}

export function videoEmbedFor(kind: string, url: string | null): string | null {
  if (!url) return null;
  if (kind === "youtube" || url.includes("youtube.") || url.includes("youtu.be")) {
    return youtubeEmbed(url);
  }
  if (kind === "vimeo" || url.includes("vimeo.com")) return vimeoEmbed(url);
  return null;
}

export function kindLabel(kind: string) {
  return RESOURCE_KINDS.find((k) => k.value === kind)?.label || "Resource";
}

export function formatFileSize(n: number | null) {
  if (!n) return "";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}
