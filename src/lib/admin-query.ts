export const PAGE_SIZES = [10, 25, 50] as const;

export type AdminListParams = {
  q?: string;
  page?: string;
  pageSize?: string;
  sort?: string;
  [key: string]: string | undefined;
};

export function parseListParams(params: AdminListParams) {
  const q = (params.q || "").trim();
  const page = Math.max(1, Number(params.page) || 1);
  const rawSize = Number(params.pageSize) || 10;
  const pageSize = PAGE_SIZES.includes(rawSize as (typeof PAGE_SIZES)[number])
    ? rawSize
    : 10;
  const sort = params.sort || "newest";
  return { q, page, pageSize, sort, skip: (page - 1) * pageSize };
}

export function buildQuery(
  base: Record<string, string | undefined>,
  updates: Record<string, string | number | undefined | null>,
) {
  const next = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...base, ...updates })) {
    if (value === undefined || value === null || value === "") continue;
    next.set(key, String(value));
  }
  const qs = next.toString();
  return qs ? `?${qs}` : "";
}

export function pageCount(total: number, pageSize: number) {
  return Math.max(1, Math.ceil(total / pageSize));
}
