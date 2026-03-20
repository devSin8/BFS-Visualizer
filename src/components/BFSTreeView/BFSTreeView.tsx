import ReactFlow, { Background, type Edge, type Node, type NodeProps } from 'reactflow'
import type { ReactFlowInstance } from 'reactflow'
import { useEffect, useMemo, useRef } from 'react'
import { useBfsStore } from '../../store/useBfsStore'
import type { BFSStep, BfsNodeStatus } from '../../bfs/types'

const TREE_NODE_SIZE = 36

function bfsStatusForStep(step: BFSStep | undefined, nodeId: string): BfsNodeStatus {
  if (!step) return 'unvisited'
  const inQueue = new Set(step.queue)
  const visited = new Set(step.visited)
  if (step.currentNodeId === nodeId) return 'current'
  if (inQueue.has(nodeId)) return 'inQueue'
  if (visited.has(nodeId)) return 'visited'
  return 'unvisited'
}

function treeNodeClass(status: BfsNodeStatus) {
  switch (status) {
    case 'current':
      return 'bg-blue-500 text-white border-blue-700'
    case 'inQueue':
      return 'bg-yellow-400 text-gray-900 border-yellow-500'
    case 'visited':
      return 'bg-green-400 text-gray-900 border-green-600'
    case 'unvisited':
    default:
      return 'bg-gray-300 text-gray-900 border-gray-400 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100'
  }
}

function TreeNode({ data }: NodeProps<{ label: string; bfsStatus?: BfsNodeStatus }>) {
  const status = data.bfsStatus ?? 'unvisited'
  return (
    <div className="flex items-center justify-center" style={{ width: TREE_NODE_SIZE, height: TREE_NODE_SIZE }}>
      <div
        title={`Node ${data.label}`}
        className={[
          'flex items-center justify-center rounded-full border text-[11px] font-semibold shadow-sm transition-transform',
          treeNodeClass(status),
        ].join(' ')}
        style={{ transform: status === 'current' ? 'scale(1.08)' : 'scale(1)' }}
      >
        {data.label}
      </div>
    </div>
  )
}

function computeDistance(parent: Record<string, string | null>, startId: string, nodeId: string) {
  if (nodeId === startId) return 0
  let dist = 0
  let cur: string | null | undefined = nodeId
  const seen = new Set<string>()
  while (cur && cur !== startId) {
    if (seen.has(cur)) return dist
    seen.add(cur)
    cur = parent[cur]
    dist++
  }
  return cur === startId ? dist : dist
}

export default function BFSTreeView() {
  const graph = useBfsStore((s) => s.graph)
  const steps = useBfsStore((s) => s.steps)
  const currentStepIndex = useBfsStore((s) => s.currentStepIndex)
  const startNodeId = useBfsStore((s) => s.startNodeId)

  const treeNodeTypes = useMemo(() => ({ treeNode: TreeNode }), [])

  const step = steps[currentStepIndex]
  const rfRef = useRef<ReactFlowInstance | null>(null)

  const nodesById = useMemo(() => new Map(graph.nodes.map((n) => [n.id, n.data.label])), [graph.nodes])

  const tree = useMemo(() => {
    if (!step || !startNodeId) return null

    const discoveredIds = new Set(Object.keys(step.parent))
    const parent = step.parent
    const levels = new Map<number, string[]>()

    for (const id of discoveredIds) {
      const d = computeDistance(parent, startNodeId, id)
      const arr = levels.get(d) ?? []
      arr.push(id)
      levels.set(d, arr)
    }

    for (const [d, ids] of levels.entries()) {
      ids.sort((a, b) => (nodesById.get(a) ?? a).localeCompare(nodesById.get(b) ?? b))
      levels.set(d, ids)
    }

    const levelYs = (d: number) => d * 100
    const levelXSpacing = 110

    const nodes: Node<{ label: string; bfsStatus?: BfsNodeStatus }>[] = []
    const edges: Edge[] = []

    // ✅ FIX: center EACH level independently
    for (const [d, ids] of levels.entries()) {
      const levelWidth = (ids.length - 1) * levelXSpacing
      const startX = -levelWidth / 2

      ids.forEach((id, idx) => {
        nodes.push({
          id,
          position: {
            x: startX + idx * levelXSpacing,
            y: levelYs(d),
          },
          data: {
            label: nodesById.get(id) ?? id,
            bfsStatus: bfsStatusForStep(step, id),
          },
          type: 'treeNode',
          draggable: false,
        })
      })
    }

    // Tree edges
    for (const [child, par] of Object.entries(parent)) {
      if (!par) continue
      const traversal = step?.traversalEdge
      const isActiveTreeEdge =
        traversal?.outcome === 'discover' && traversal.from === par && traversal.to === child
      edges.push({
        id: `tree-${par}-${child}`,
        source: par,
        target: child,
        type: 'smoothstep',
        animated: Boolean(isActiveTreeEdge),
        className: isActiveTreeEdge ? 'bfs-edge-pulse' : '',
        style: {
          stroke: '#22c55e',
          strokeWidth: 2,
          opacity: 0.85,
        },
      })
    }

    return { nodes, edges }
  }, [step, startNodeId, nodesById])

  useEffect(() => {
    if (!rfRef.current || !tree) return
    rfRef.current.fitView({ padding: 0.2, duration: 250 })
  }, [tree])

  return (
    <div className="h-[320px] w-full">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">BFS Tree (expanding)</h3>
        <div className="text-xs text-gray-500 dark:text-gray-400">
          {step ? `Step ${step.index + 1}` : 'Run BFS to build the tree.'}
        </div>
      </div>

      {tree ? (
        <ReactFlow
          nodes={tree.nodes}
          edges={tree.edges}
          nodeTypes={treeNodeTypes}
          fitView
          nodesDraggable={false}
          elementsSelectable={false}
          panOnScroll={false}
          zoomOnScroll={false}
          translateExtent={[[-1000, -1000], [1000, 1000]]} 
          nodeExtent={[[-1000, -1000], [1000, 1000]]}        
          onInit={(instance) => {
            rfRef.current = instance
          }}
        >
          <Background gap={18} size={1} />
        </ReactFlow>
      ) : (
        <div className="flex h-[260px] items-center justify-center rounded-lg bg-gray-50 text-sm text-gray-600 dark:bg-gray-800/40 dark:text-gray-300">
          Add nodes/edges in the graph, choose a start node, then click <b>Run BFS</b>.
        </div>
      )}
    </div>
  )
}
