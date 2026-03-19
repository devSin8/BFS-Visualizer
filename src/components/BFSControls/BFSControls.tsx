import { useEffect, useMemo, useRef } from 'react'
import { useBfsStore } from '../../store/useBfsStore'

export default function BFSControls() {
  const graph = useBfsStore((s) => s.graph)
  const startNodeId = useBfsStore((s) => s.startNodeId)
  const steps = useBfsStore((s) => s.steps)
  const currentStepIndex = useBfsStore((s) => s.currentStepIndex)
  const isPlaying = useBfsStore((s) => s.isPlaying)
  const speed = useBfsStore((s) => s.speed)

  const setGraphDirected = useBfsStore((s) => s.setGraphDirected)
  const setStartNodeId = useBfsStore((s) => s.setStartNodeId)
  const runBfs = useBfsStore((s) => s.runBfs)
  const resetPlayback = useBfsStore((s) => s.resetPlayback)
  const stepForward = useBfsStore((s) => s.stepForward)
  const stepBackward = useBfsStore((s) => s.stepBackward)
  const setPlaying = useBfsStore((s) => s.setPlaying)
  const setSpeed = useBfsStore((s) => s.setSpeed)
  const saveGraph = useBfsStore((s) => s.saveGraph)
  const loadGraph = useBfsStore((s) => s.loadGraph)

  const intervalMs = useMemo(() => {
    // Map slider [0..100] to [1900..250]ms.
    const t = Math.max(0, Math.min(1, speed / 100))
    return Math.round(1900 - t * 1650)
  }, [speed])

  const lastTickRef = useRef<number | null>(null)

  useEffect(() => {
    if (!isPlaying) {
      lastTickRef.current = null
      return
    }

    let raf = 0
    const tick = (now: number) => {
      const st = useBfsStore.getState()
      if (!st.isPlaying) return
      if (st.steps.length <= 1) return
      const atLast = st.currentStepIndex >= st.steps.length - 1
      if (atLast) {
        st.setPlaying(false)
        lastTickRef.current = null
        return
      }

      if (lastTickRef.current == null) lastTickRef.current = now

      if (now - lastTickRef.current >= intervalMs) {
        st.stepForward()
        lastTickRef.current = now
      }

      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [isPlaying, intervalMs, steps.length])

  const hasSteps = steps.length > 0
  const canPlay = hasSteps && currentStepIndex < steps.length - 1

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <div className="text-xs font-semibold">Directed Graph</div>
            <div className="text-[11px] text-gray-500 dark:text-gray-400">Edge direction affects BFS neighbors.</div>
          </div>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={graph.directed}
              onChange={(e) => setGraphDirected(e.target.checked)}
            />
            <span className="text-xs font-semibold">{graph.directed ? 'On' : 'Off'}</span>
          </label>
        </div>
      </div>

      <div className="space-y-2 rounded-lg border border-gray-200 p-2 dark:border-gray-800">
        <label className="text-xs font-semibold">Start Node</label>
        <select
          className="w-full rounded-md border border-gray-300 bg-white px-2 py-1 text-xs dark:border-gray-700 dark:bg-gray-900"
          value={startNodeId ?? ''}
          onChange={(e) => setStartNodeId(e.target.value)}
          disabled={graph.nodes.length === 0}
        >
          {graph.nodes.map((n) => (
            <option key={n.id} value={n.id}>
              {n.data.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="w-full rounded-md bg-indigo-600 px-2 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
          onClick={() => runBfs()}
          disabled={!startNodeId || graph.nodes.length === 0}
        >
          Run BFS
        </button>
      </div>

      <div className="space-y-2 rounded-lg border border-gray-200 p-2 dark:border-gray-800">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold">Playback</div>
            <div className="text-[11px] text-gray-500 dark:text-gray-400">
              {isPlaying ? 'Playing' : 'Paused'} • {intervalMs}ms/step
            </div>
          </div>

          <button
            type="button"
            className="rounded-md bg-gray-900 px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 dark:bg-gray-100 dark:text-gray-900"
            disabled={!hasSteps}
            onClick={() => setPlaying(!isPlaying)}
          >
            {isPlaying ? 'Pause' : 'Play'}
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            className="rounded-md bg-gray-100 px-2 py-2 text-xs font-semibold hover:opacity-90 dark:bg-gray-800"
            disabled={!hasSteps || currentStepIndex === 0}
            onClick={() => {
              setPlaying(false)
              stepBackward()
            }}
          >
            Back
          </button>
          <button
            type="button"
            className="rounded-md bg-gray-100 px-2 py-2 text-xs font-semibold hover:opacity-90 dark:bg-gray-800"
            disabled={!canPlay}
            onClick={() => {
              setPlaying(false)
              stepForward()
            }}
          >
            Forward
          </button>
          <button
            type="button"
            className="rounded-md bg-gray-100 px-2 py-2 text-xs font-semibold hover:opacity-90 dark:bg-gray-800"
            disabled={!hasSteps}
            onClick={() => resetPlayback()}
          >
            Reset
          </button>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between gap-3">
            <div className="text-xs font-semibold">Speed</div>
            <div className="text-[11px] text-gray-500 dark:text-gray-400">{speed}</div>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="w-full"
          />
        </div>
      </div>

      <div className="space-y-2 rounded-lg border border-gray-200 p-2 dark:border-gray-800">
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold">Save / Load</div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            className="rounded-md bg-gray-100 px-2 py-2 text-xs font-semibold hover:opacity-90 dark:bg-gray-800"
            onClick={() => saveGraph()}
            disabled={graph.nodes.length === 0}
          >
            Save
          </button>
          <button
            type="button"
            className="rounded-md bg-gray-100 px-2 py-2 text-xs font-semibold hover:opacity-90 dark:bg-gray-800"
            onClick={() => loadGraph()}
          >
            Load
          </button>
        </div>
      </div>
    </div>
  )
}

