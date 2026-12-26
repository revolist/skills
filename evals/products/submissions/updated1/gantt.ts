import { createDependencyGraph, topologicallySortDependencyGraph } from '@revolist/gantt'

export function plan(ids: string[], links: { id: string, from: string, to: string }[]): {
  order: string[], cycle: string[]
} {
  const tasks = new Set(ids)
  const dependencies = links.map(({ id, from, to }) => {
    if (!tasks.has(from) || !tasks.has(to)) {
      throw new Error(`Unknown endpoint in dependency ${id}: ${from} -> ${to}`)
    }
    return {
      id,
      predecessorTaskId: from,
      successorTaskId: to,
      type: 'finish-to-start' as const,
      lagDays: 0,
    }
  })
  const result = topologicallySortDependencyGraph(createDependencyGraph([...ids], dependencies))
  return result.ok
    ? { order: [...result.order], cycle: [] }
    : { order: [], cycle: [...result.cycle.dependencyIds] }
}
