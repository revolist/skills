export async function read(
  prefix: string,
  offset: number,
  limit: number,
  signal?: AbortSignal,
) {
  const host = window as Window & { requests?: unknown[] };
  (host.requests ??= []).push([
    prefix,
    offset,
    limit,
    signal instanceof AbortSignal,
  ]);
  signal?.throwIfAborted();
  return {
    rows: Array.from({ length: 47 }, (_, i) => ({
      id: prefix + (i + 1),
      balance: (i + 1) * 11,
    })).slice(offset, offset + limit),
    total: 47,
  };
}
