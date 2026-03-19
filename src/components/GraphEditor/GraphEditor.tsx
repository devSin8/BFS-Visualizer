import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import ReactFlow, {
  Background,
  Controls as FlowControls,
  type Edge,
  type Node,
  type NodeProps,
  MarkerType,
  useEdgesState,
  useNodesState,
} from 'reactflow'
import type { ReactFlowInstance } from 'reactflow'
import { useBfsStore } from '../../store/useBfsStore'
import type { BfsNodeStatus, BFSStep } from '../../bfs/types'

type GraphNode = Node<{ label: string; bfsStatus?: BfsNodeStatus }>
type GraphEdge = Edge<{ weight?: number }>

function nodeStatusForStep(step: BFSStep | undefined, nodeId: string): BfsNodeStatus {
  if (!step) return 'unvisited'
  const inQueue = new Set(step.queue)
  const visited = new Set(step.visited)
  if (step.currentNodeId === nodeId) return 'current'
  if (inQueue.has(nodeId)) return 'inQueue'
  if (visited.has(nodeId)) return 'visited'
  return 'unvisited'
}

function edgeConnectsUndirected(edge: GraphEdge, a: string, b: string) {
  return (edge.source === a && edge.target === b) || (edge.source === b && edge.target === a)
}

function edgeConnectsDirected(edge: GraphEdge, from: string, to: string) {
  return edge.source === from && edge.target === to
}

function traversalMatchesEdge(
  step: BFSStep | undefined,
  edge: GraphEdge,
  directed: boolean,
): boolean {
  if (!step?.traversalEdge) return false
  const { from, to } = step.traversalEdge
  if (directed) return edgeConnectsDirected(edge, from, to)
  return edgeConnectsUndirected(edge, from, to)
}

function treeMatchesEdge(
  step: BFSStep | undefined,
  edge: GraphEdge,
  directed: boolean,
): boolean {
  if (!step) return false
  const parent = step.parent
  for (const [child, par] of Object.entries(parent)) {
    if (!par) continue
    if (directed) {
      if (edge.source === par && edge.target === child) return true
    } else {
      if (edgeConnectsUndirected(edge, par, child)) return true
    }
  }
  return false
}

function bfsStatusStyles(status: BfsNodeStatus) {
  switch (status) {
    case 'inQueue':
      return 'bg-yellow-400 text-gray-900 border-yellow-500'
    case 'visited':
      return 'bg-green-400 text-gray-900 border-green-600'
    case 'current':
      return 'bg-blue-500 text-white border-blue-700'
    case 'unvisited':
    default:
      return 'bg-gray-300 text-gray-900 border-gray-400 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100'
  }
}

function BfsNode(props: NodeProps<{ label: string; bfsStatus?: BfsNodeStatus }>) {
  const steps = useBfsStore((s) => s.steps)
  const currentStepIndex = useBfsStore((s) => s.currentStepIndex)
  const step = steps[currentStepIndex]
  const status = nodeStatusForStep(step, props.id)
  return (
    <div
      title={`Node ${props.data.label}`}
      className="flex items-center justify-center"
      style={{ width: 42, height: 42 }}
    >
      <div
        className={[
          'flex items-center justify-center rounded-full border text-xs font-semibold shadow-sm transition-[background-color,transform,box-shadow]',
          bfsStatusStyles(status),
        ].join(' ')}
        style={{
          boxShadow: status === 'current' ? '0 0 0 4px rgba(59,130,246,0.25)' : undefined,
        }}
      >
        {props.data.label}
      </div>
    </div>
  )
}

function round2(n: number) {
  return Math.round(n * 100) / 100
}

function nodesSignature(ns: GraphNode[]) {
  // Include only the fields that matter for graph structure + positioning.
  return ns
    .map((n) => {
      const x = n.position?.x ?? 0
      const y = n.position?.y ?? 0
      return `${n.id}:${round2(x)}:${round2(y)}:${n.data?.label ?? ''}:${n.type ?? ''}`
    })
    .sort()
    .join('|')
}

function edgesSignature(es: GraphEdge[]) {
  return es
    .map((e) => `${e.id}:${e.source}->${e.target}:${e.data?.weight ?? ''}:${e.type ?? ''}`)
    .sort()
    .join('|')
}

export default function GraphEditor() {
  const graph = useBfsStore((s) => s.graph)
  const setGraph = useBfsStore((s) => s.setGraph)
  const steps = useBfsStore((s) => s.steps)
  const currentStepIndex = useBfsStore((s) => s.currentStepIndex)
  const directed = useBfsStore((s) => s.graph.directed)

  const step = steps[currentStepIndex]

  const [mode, setMode] = useState<'add-node' | 'add-edge' | 'select'>('add-node')
  const [newNodeLabel, setNewNodeLabel] = useState('A')
  const [edgeWeight, setEdgeWeight] = useState<string>('1')
  const [edgeFromId, setEdgeFromId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const flowRef = useRef<ReactFlowInstance | null>(null)

  // ReactFlow expects referentially-stable node/edge arrays to avoid cascading updates.
  const [nodes, setNodes, onNodesChange] = useNodesState<GraphNode['data']>([])
  const [edges, setEdges, onEdgesChange] = useEdgesState<GraphEdge['data']>([])

  // Sync store -> local ReactFlow state.
  useEffect(() => {
    setNodes(graph.nodes as GraphNode[])
    setEdges(graph.edges as GraphEdge[])
  }, [graph.nodes, graph.edges, setNodes, setEdges])

  // Sync local ReactFlow edits -> store (used for Save/Load and for building edges/nodes).
  useEffect(() => {
    const storeNodes = graph.nodes as GraphNode[]
    const storeEdges = graph.edges as GraphEdge[]
    const syncedNodes = nodesSignature(nodes as GraphNode[]) === nodesSignature(storeNodes)
    const syncedEdges = edgesSignature(edges as GraphEdge[]) === edgesSignature(storeEdges)
    if (directed === graph.directed && syncedNodes && syncedEdges) return
    setGraph({ directed, nodes: nodes as GraphNode[], edges: edges as GraphEdge[] })
  }, [directed, edges, graph.directed, graph.edges, graph.nodes, nodes, setGraph])

  const nodeTypes = useMemo(() => ({ bfsNode: BfsNode }), [])

  const visualEdges = useMemo(() => {
    const tree = treeMatchesEdge
    const activeTraversal = traversalMatchesEdge

    return edges.map((e) => {
      const isTree = tree(step, e as GraphEdge, directed)
      const isActive = activeTraversal(step, e as GraphEdge, directed)
      const traversal = step?.traversalEdge

      const outcome = traversal?.outcome
      const stroke =
        isActive && outcome === 'discover'
          ? '#f59e0b'
          : isActive && outcome === 'skip'
            ? '#ef4444'
            : isTree
              ? '#22c55e'
              : '#9ca3af'

      const animated = isActive
      const className = isActive ? 'bfs-edge-pulse' : ''

      const style: CSSProperties = {
        stroke,
        strokeWidth: isTree ? 2.6 : 2,
        opacity: isTree || isActive ? 1 : 0.55,
      }

      const markerEnd = directed
        ? {
            type: MarkerType.ArrowClosed,
            width: 18,
            height: 18,
          }
        : undefined

      // React Flow uses the `label` field for edge text.
      const label = typeof e.data?.weight === 'number' ? String(e.data.weight) : undefined

      return {
        ...(e as GraphEdge),
        type: 'smoothstep',
        markerEnd,
        style,
        animated,
        className,
        label,
        labelBgStyle: { fill: 'rgba(17,24,39,0.85)' },
        labelStyle: { fill: '#fff', fontSize: 12, fontWeight: 600 },
      }
    })
  }, [edges, directed, step])

  return (
    <div className="relative h-[520px] w-full">
      <div className="absolute left-2 top-2 z-20 flex flex-col gap-2 rounded-xl border border-gray-200 bg-white/90 p-2 shadow-sm backdrop-blur dark:border-gray-800 dark:bg-gray-900/60">
        <div className="flex items-center gap-2">
          <button
            type="button"
            className={[
              'rounded-md px-2 py-1 text-xs font-semibold',
              mode === 'add-node' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200',
            ].join(' ')}
            onClick={() => {
              setMode('add-node')
              setEdgeFromId(null)
            }}
          >
            Add Node
          </button>
          <button
            type="button"
            className={[
              'rounded-md px-2 py-1 text-xs font-semibold',
              mode === 'add-edge' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200',
            ].join(' ')}
            onClick={() => {
              setMode('add-edge')
              setEdgeFromId(null)
            }}
          >
            Add Edge
          </button>
        </div>

        <div className="flex flex-col gap-1">
          {mode === 'add-node' ? (
            <>
              <label className="text-[11px] font-semibold text-gray-600 dark:text-gray-300">
                Node label
              </label>
              <input
                value={newNodeLabel}
                onChange={(e) => setNewNodeLabel(e.target.value)}
                className="w-32 rounded-md border border-gray-300 bg-white px-2 py-1 text-xs dark:border-gray-700 dark:bg-gray-900"
              />
              <div className="text-[11px] text-gray-500 dark:text-gray-300">
                Click canvas to place.
              </div>
            </>
          ) : (
            <>
              <label className="text-[11px] font-semibold text-gray-600 dark:text-gray-300">
                Edge weight (optional)
              </label>
              <input
                value={edgeWeight}
                onChange={(e) => setEdgeWeight(e.target.value)}
                className="w-32 rounded-md border border-gray-300 bg-white px-2 py-1 text-xs dark:border-gray-700 dark:bg-gray-900"
              />

              <div className="text-[11px] text-gray-500 dark:text-gray-300">
                {edgeFromId ? `From: ${edgeFromId} (click target)` : 'Click source, then target.'}
              </div>
              {error ? (
                <div className="text-[11px] font-semibold text-red-600">{error}</div>
              ) : null}
            </>
          )}
        </div>
      </div>

      <ReactFlow
        nodes={nodes}
        edges={visualEdges}
        fitView
        onInit={(instance) => {
          flowRef.current = instance
        }}
        nodeTypes={nodeTypes}
        nodesDraggable={mode !== 'select'}
        panOnDrag
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onPaneClick={(event) => {
          if (mode !== 'add-node') return
          const label = newNodeLabel.trim()
          if (!label) return

          const existing = nodes.some((n) => n.id === label)
          if (existing) {
            setError(`Node "${label}" already exists.`)
            setTimeout(() => setError(null), 1800)
            return
          }

          const rf = flowRef.current
          if (!rf) return

          const bounds = (event.target as HTMLElement)?.getBoundingClientRect?.()
          const x = event.clientX - (bounds?.left ?? 0)
          const y = event.clientY - (bounds?.top ?? 0)
          const pos = rf.project({ x, y })

          const node: GraphNode = {
            id: label,
            position: pos,
            data: { label },
            type: 'bfsNode',
            draggable: true,
          }

          setNodes((nds) => [...nds, node])
        }}
        onNodeClick={(_event, node) => {
          if (mode !== 'add-edge') return
          if (edgeFromId == null) {
            setEdgeFromId(node.id)
            return
          }
          if (edgeFromId === node.id) return

          const from = edgeFromId
          const to = node.id
          const weightTrim = edgeWeight.trim()
          const weight = weightTrim === '' ? undefined : Number(weightTrim)
          if (weightTrim !== '' && Number.isNaN(weight)) {
            setError('Weight must be a number.')
            setTimeout(() => setError(null), 1800)
            return
          }

          // Canonicalize undirected edges so we don't double-store.
          const canonical =
            directed
              ? { source: from, target: to }
              : from < to
                ? { source: from, target: to }
                : { source: to, target: from }

          const existing = edges.find(
            (e) => e.source === canonical.source && e.target === canonical.target,
          )

          const newEdgeId = `e-${canonical.source}-${canonical.target}`

          if (existing) {
            // Update weight if present.
            const nextEdges = edges.map((e) =>
              e.id === existing.id ? { ...e, data: { ...e.data, weight } } : e,
            )
            setEdges(nextEdges)
          } else {
            const edge: GraphEdge = {
              id: newEdgeId,
              source: canonical.source,
              target: canonical.target,
              data: { weight },
              type: 'smoothstep',
            }
            setEdges((eds) => [...eds, edge])
          }

          setEdgeFromId(null)
        }}
      >
        <Background gap={20} size={1} />
        <FlowControls />
      </ReactFlow>
    </div>
  )
}

