import { read } from './service';
import type { PaginationConfig } from '@revolist/revogrid-pro';
export function options(prefix: string): PaginationConfig {
  return {
    itemsPerPage: 10,
    initialPage: 0,
    total: 47,
    async loadData(skip, take, _o, _a, _b, _c, _d, _e, _f, ctx) {
      const { rows, total } = await read(prefix, skip, take, ctx?.signal);
      return { data: rows, total };
    },
  };
}
