import { definePlugin } from '@revolist/revogrid';

type Loader = (query: string, signal: AbortSignal) => Promise<string>;

export function defineLatestLoad(load: Loader) {
  return definePlugin(({ onDestroy }) => {
    let active = true;
    let pending: AbortController | undefined;
    let result: string | undefined;

    onDestroy(() => {
      active = false;
      pending?.abort();
      pending = undefined;
    });

    return {
      async run(query: string) {
        if (!active) return;

        pending?.abort();
        const request = new AbortController();
        pending = request;
        try {
          const value = await load(query, request.signal);
          if (!request.signal.aborted && pending === request) result = value;
        } catch (error) {
          if (!request.signal.aborted) throw error;
        } finally {
          if (pending === request) pending = undefined;
        }
      },
      read: () => result,
    };
  });
}
