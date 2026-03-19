import type { Edge, Node } from 'reactflow'

export type BfsNodeStatus = 'unvisited' | 'inQueue' | 'visited' | 'current'

export type GraphNode = Node<{ label: string; bfsStatus?: BfsNodeStatus }>
export type GraphEdge = Edge<{ weight?: number }>

export type EdgeOutcome = 'discover' | 'skip'

export type BFSTraversalEdge = {
  from: string
  to: string
  outcome: EdgeOutcome
}

export type BFSStep = {
  index: number
  action: string
  currentNodeId: string | null
  queue: string[]
  visited: string[]
  parent: Record<string, string | null>
  traversalEdge?: BFSTraversalEdge
  newlyEnqueued?: string[]
  currentLevel?: number
  done?: boolean
}

export type BfsGraphModel = {
  directed: boolean
  nodes: GraphNode[]
  edges: GraphEdge[]
}

