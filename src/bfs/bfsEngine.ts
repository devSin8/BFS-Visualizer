import type { BFSStep, BfsGraphModel, EdgeOutcome } from './types'

function bfsLevel(parent: Record<string, string | null>, startId: string, nodeId: string): number {
  if (nodeId === startId) return 0
  let steps = 0
  let cur: string | null | undefined = nodeId
  const seen = new Set<string>()
  while (cur && cur !== startId) {
    if (seen.has(cur)) return steps
    seen.add(cur)
    cur = parent[cur]
    steps++
  }
  return cur === startId ? steps : steps
}

function uniqueSortedNeighbors(
  graph: BfsGraphModel,
  getLabel: (id: string) => string,
  directed: boolean,
): Record<string, string[]> {
  const adj = new Map<string, Set<string>>()
  for (const n of graph.nodes) adj.set(n.id, new Set())

  for (const e of graph.edges) {
    if (!adj.has(e.source)) adj.set(e.source, new Set())
    if (!adj.has(e.target)) adj.set(e.target, new Set())

    if (directed || graph.directed) {
      // Directed: neighbors only from source -> target.
      adj.get(e.source)!.add(e.target)
    } else {
      // Undirected: treat as bidirectional.
      adj.get(e.source)!.add(e.target)
      adj.get(e.target)!.add(e.source)
    }
  }

  const res: Record<string, string[]> = {}
  for (const [id, set] of adj.entries()) {
    res[id] = Array.from(set).sort((a, b) => getLabel(a).localeCompare(getLabel(b)))
  }
  return res
}

export function generateBFSSteps(
  graph: BfsGraphModel,
  startId: string,
): BFSStep[] {
  const nodesById = new Map(graph.nodes.map((n) => [n.id, n]))
  const getLabel = (id: string) => nodesById.get(id)?.data.label ?? id

  if (!nodesById.has(startId)) return []

  const neighborMap = uniqueSortedNeighbors(graph, getLabel, graph.directed)
  const steps: BFSStep[] = []

  const visited = new Set<string>()
  const parent: Record<string, string | null> = {}
  const queue: string[] = []

  visited.add(startId)
  parent[startId] = null
  queue.push(startId)

  steps.push({
    index: 0,
    action: `Start BFS from node ${getLabel(startId)}`,
    currentNodeId: startId,
    queue: [...queue],
    visited: Array.from(visited),
    parent: { ...parent },
    currentLevel: 0,
  })

  let stepIndex = 1

  while (queue.length > 0) {
    const current = queue.shift()!
    steps.push({
      index: stepIndex++,
      action: `Dequeue node ${getLabel(current)}.`,
      currentNodeId: current,
      queue: [...queue],
      visited: Array.from(visited),
      parent: { ...parent },
      currentLevel: bfsLevel(parent, startId, current),
    })

    const neighbors = neighborMap[current] ?? []
    for (const nb of neighbors) {
      const outcome: EdgeOutcome = visited.has(nb) ? 'skip' : 'discover'

      if (outcome === 'discover') {
        visited.add(nb)
        parent[nb] = current
        queue.push(nb)

        steps.push({
          index: stepIndex++,
          action: `Visit node ${getLabel(nb)} (neighbor of ${getLabel(current)}), mark it visited, and add it to the queue.`,
          currentNodeId: current,
          queue: [...queue],
          visited: Array.from(visited),
          parent: { ...parent },
          currentLevel: bfsLevel(parent, startId, nb),
          traversalEdge: { from: current, to: nb, outcome },
          newlyEnqueued: [nb],
        })
      } else {
        steps.push({
          index: stepIndex++,
          action: `Node ${getLabel(nb)} is already visited, so we skip it.`,
          currentNodeId: current,
          queue: [...queue],
          visited: Array.from(visited),
          parent: { ...parent },
          currentLevel: bfsLevel(parent, startId, current),
          traversalEdge: { from: current, to: nb, outcome },
        })
      }
    }
  }

  steps.push({
    index: stepIndex,
    action: 'BFS complete.',
    currentNodeId: null,
    queue: [],
    visited: Array.from(visited),
    parent: { ...parent },
    done: true,
  })

  return steps
}

