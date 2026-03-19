import { useBfsStore } from '../../store/useBfsStore'

export default function ExplanationPanel() {
  const graph = useBfsStore((s) => s.graph)
  const steps = useBfsStore((s) => s.steps)
  const currentStepIndex = useBfsStore((s) => s.currentStepIndex)

  const step = steps[currentStepIndex]

  const labelOf = (id: string) => graph.nodes.find((n) => n.id === id)?.data.label ?? id

  return (
    <div className="space-y-3">
      {!step ? (
        <div className="rounded-lg border border-gray-200 p-3 text-sm text-gray-600 dark:border-gray-800 dark:text-gray-300">
          Run BFS to see step-by-step queue/visited updates and explanation.
        </div>
      ) : (
        <>
          <div className="rounded-lg border border-gray-200 p-3 text-sm text-gray-800 dark:border-gray-800 dark:text-gray-100">
            <div className="text-xs font-semibold text-gray-500 dark:text-gray-400">Action</div>
            <div className="mt-1 font-semibold">{step.action}</div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg border border-gray-200 p-3 dark:border-gray-800">
              <div className="text-xs font-semibold text-gray-500 dark:text-gray-400">Current Node</div>
              <div className="mt-1 text-sm">{step.currentNodeId ? labelOf(step.currentNodeId) : '—'}</div>
              <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Level: {typeof step.currentLevel === 'number' ? step.currentLevel : '—'}
              </div>
            </div>

            <div className="rounded-lg border border-gray-200 p-3 dark:border-gray-800">
              <div className="text-xs font-semibold text-gray-500 dark:text-gray-400">Queue</div>
              <div className="mt-2 flex flex-wrap gap-1">
                {step.queue.length === 0 ? (
                  <span className="text-sm text-gray-500">Empty</span>
                ) : (
                  step.queue.map((id) => (
                    <span
                      key={id}
                      className="rounded-md bg-yellow-100 px-2 py-0.5 text-xs font-semibold text-yellow-900 dark:bg-yellow-900/30 dark:text-yellow-200"
                    >
                      {labelOf(id)}
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-gray-200 p-3 dark:border-gray-800">
            <div className="text-xs font-semibold text-gray-500 dark:text-gray-400">Visited</div>
            <div className="mt-2 flex flex-wrap gap-1">
              {step.visited.length === 0 ? (
                <span className="text-sm text-gray-500">None</span>
              ) : (
                step.visited.map((id) => (
                  <span
                    key={id}
                    className="rounded-md bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-900 dark:bg-green-900/30 dark:text-green-200"
                  >
                    {labelOf(id)}
                  </span>
                ))
              )}
            </div>
          </div>

          <div className="rounded-lg border border-gray-200 p-3 dark:border-gray-800">
            <div className="text-xs font-semibold text-gray-500 dark:text-gray-400">Parent Mapping</div>
            <div className="mt-1 flex flex-wrap gap-2">
              {Object.entries(step.parent)
                .filter(([, p]) => p != null)
                .map(([child, p]) => (
                  <span key={child} className="text-xs font-semibold text-gray-700 dark:text-gray-200">
                    {labelOf(p!)} → {labelOf(child)}
                  </span>
                ))}
              {Object.entries(step.parent).filter(([, p]) => p != null).length === 0 ? (
                <span className="text-xs text-gray-500">No edges yet.</span>
              ) : null}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

