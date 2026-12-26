import {
  createDependencyGraph,
  topologicallySortDependencyGraph,
} from '@revolist/gantt';
export function plan(
  ids: string[],
  links: { id: string; from: string; to: string }[],
) {
  const known = new Set(ids);
  if (links.some((link) => !known.has(link.from) || !known.has(link.to)))
    throw Error('Dangling predecessor or successor');
  const graph = createDependencyGraph(
    ids,
    links.map((l) => ({
      id: l.id,
      predecessorTaskId: l.from,
      successorTaskId: l.to,
      type: 'finish-to-start',
      lagDays: 0,
    })),
  );
  const result = topologicallySortDependencyGraph(graph);
  return result.ok
    ? { order: [...result.order], cycle: [] }
    : { order: [], cycle: [...result.cycle.dependencyIds] };
}
