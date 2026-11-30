export function getMinimumPageSize(hybrid: boolean, height: number, rowHeight: number): number {
  return hybrid ? normalizePageSize(Math.ceil(height / rowHeight) * 5) ?? 1 : 1;
}

export function normalizePageSize(size: number): number | undefined {
  return Number.isFinite(size) && size >= 1 ? Math.trunc(size) : undefined;
}

export function getTotalPages(totalCount: number, pageSize: number, paginated: boolean): number {
  return paginated ? Math.ceil(totalCount / pageSize) : Number(totalCount > 0);
}

export function clampPage(page: number, totalPages: number): number {
  return Math.min(Math.max(1, Math.trunc(page)), Math.max(1, totalPages));
}
