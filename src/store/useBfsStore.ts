import { create } from 'zustand'
import type { Edge, Node } from 'reactflow'
import type { BFSStep, BfsGraphModel } from '../bfs/types'
import { generateBFSSteps } from '../bfs/bfsEngine'

export type GraphModelState = {
  directed: boolean
  nodes: Node<{ label: string; bfsStatus?: 'unvisited' | 'inQueue' | 'visited' | 'current' }>[]
  edges: Edge<{ weight?: number }>[]
}

const STORAGE_KEY = 'bfs-visualizer-graph-v1'

type BfsStore = {
  graph: GraphModelState
  startNodeId: string | null

  steps: BFSStep[]
  currentStepIndex: number

  isPlaying: boolean
  speed: number // 0..100

  setGraph: (graph: GraphModelState) => void
  setGraphDirected: (directed: boolean) => void
  setStartNodeId: (id: string) => void

  runBfs: () => void
  resetPlayback: () => void
  stepForward: () => void
  stepBackward: () => void
  setPlaying: (next: boolean) => void
  setSpeed: (speed: number) => void

  saveGraph: () => void
  loadGraph: () => void
}

function emptyGraph(): GraphModelState {
  return { directed: false, nodes: [], edges: [] }
}

export const useBfsStore = create<BfsStore>((set, get) => ({
  graph: emptyGraph(),
  startNodeId: null,
  steps: [],
  currentStepIndex: 0,
  isPlaying: false,
  speed: 55,

  setGraph: (graph) => {
    const normalized: GraphModelState = {
      ...graph,
      nodes: graph.nodes.map((n) => ({
        ...n,
        type: 'bfsNode',
      })),
    }
    set({
      graph: normalized,
      steps: [],
      currentStepIndex: 0,
      isPlaying: false,
      startNodeId: normalized.nodes[0]?.id ?? null,
    })
  },

  setGraphDirected: (directed) => {
    set((s) => ({
      graph: { ...s.graph, directed },
      steps: [],
      currentStepIndex: 0,
      isPlaying: false,
    }))
  },

  setStartNodeId: (id) => {
    set({ startNodeId: id, steps: [], currentStepIndex: 0, isPlaying: false })
  },

  runBfs: () => {
    const { graph, startNodeId } = get()
    if (!startNodeId) return
    const model: BfsGraphModel = {
      directed: graph.directed,
      nodes: graph.nodes,
      edges: graph.edges,
    }
    const steps = generateBFSSteps(model, startNodeId)
    set({ steps, currentStepIndex: 0, isPlaying: false })
  },

  resetPlayback: () => {
    set({ currentStepIndex: 0, isPlaying: false })
  },

  stepForward: () => {
    set((s) => {
      const next = Math.min(s.currentStepIndex + 1, Math.max(0, s.steps.length - 1))
      return { currentStepIndex: next }
    })
  },

  stepBackward: () => {
    set((s) => {
      const next = Math.max(0, s.currentStepIndex - 1)
      return { currentStepIndex: next }
    })
  },

  setPlaying: (next) => set({ isPlaying: next }),

  setSpeed: (speed) => set({ speed: Math.max(0, Math.min(100, speed)) }),

  saveGraph: () => {
    const { graph } = get()
    localStorage.setItem(STORAGE_KEY, JSON.stringify(graph))
  },

  loadGraph: () => {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return
    try {
      const parsed = JSON.parse(raw) as GraphModelState
      const normalized: GraphModelState = {
        ...parsed,
        nodes: parsed.nodes.map((n) => ({
          ...n,
          type: 'bfsNode',
        })),
      }
      set({
        graph: normalized,
        steps: [],
        currentStepIndex: 0,
        isPlaying: false,
        startNodeId: normalized.nodes[0]?.id ?? null,
      })
    } catch {
      // ignore
    }
  },
}))

