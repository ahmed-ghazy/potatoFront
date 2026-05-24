export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface ListQuery {
  search?: string;
  from?: string;
  to?: string;
  page?: number;
  pageSize?: number;
}

export const PAGE_SIZE_OPTIONS = [5, 10, 20, 50] as const;
export const DEFAULT_PAGE_SIZE = 20;
export const MOBILE_PAGE_SIZE = 5;
export const MOBILE_BREAKPOINT_PX = 768;

/** Initial page size: 5 on mobile, DEFAULT_PAGE_SIZE otherwise. */
export function initialPageSize(): number {
  if (typeof window === 'undefined') return DEFAULT_PAGE_SIZE;
  return window.innerWidth < MOBILE_BREAKPOINT_PX ? MOBILE_PAGE_SIZE : DEFAULT_PAGE_SIZE;
}
