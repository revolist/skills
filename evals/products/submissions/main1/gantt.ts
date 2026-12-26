import { createDependencyGraph, topologicallySortDependencyGraph, type DependencyEntity } from '@revolist/gantt';

export function plan(
  ids: string[],
  links: { id: string; from: string; to: string }[]
): { order: string[]; cycle: string[] } {
  const known = new Set(ids);
  const dependencies = links.map(({ id, from, to }): DependencyEntity => {
    if (!known.has(from) || !known.has(to)) {
      throw new Error(`Unknown endpoint in dependency ${id}: ${from} -> ${to}`);
    }
    return {
      id,
      predecessorTaskId: from,
      successorTaskId: to,
      type: 'finish-to-start',
      lagDays: 0
    };
  });
  const result = topologicallySortDependencyGraph(createDependencyGraph([...ids], dependencies));
  return result.ok
    ? { order: [...result.order], cycle: [] }
    : { order: [], cycle: [...result.cycle.dependencyIds] };
}
