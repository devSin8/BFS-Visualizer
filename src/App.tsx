import { useState } from 'react'
import GraphEditor from './components/GraphEditor/GraphEditor'
import BFSTreeView from './components/BFSTreeView/BFSTreeView'
import BFSControls from './components/BFSControls/BFSControls'
import ExplanationPanel from './components/ExplanationPanel/ExplanationPanel'
import Legend from './components/Legend/Legend'
import DarkModeToggle from './components/DarkModeToggle/DarkModeToggle'
import { useBfsStore } from './store/useBfsStore'
import { buildExampleGraphA, buildExampleGraphB, buildExampleGraphC } from './examples/examples'

export default function App() {
  const setGraph = useBfsStore((s) => s.setGraph)
  const steps = useBfsStore((s) => s.steps)
  const currentStepIndex = useBfsStore((s) => s.currentStepIndex)

  const examples = [
    { id: 'example-a', name: 'Example A (Undirected)', build: buildExampleGraphA },
    { id: 'example-b', name: 'Example B (Directed)', build: buildExampleGraphB },
    { id: 'example-c', name: 'Example C (Bigger Undirected)', build: buildExampleGraphC },
  ] as const

  const [selectedExampleId, setSelectedExampleId] = useState<(typeof examples)[number]['id']>(examples[0].id)
  const activeExample = examples.find((e) => e.id === selectedExampleId) ?? examples[0]

  return (
    <div className="min-h-screen bg-white text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      <div className="mx-auto max-w-7xl p-3 md:p-5">
        <header className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="h-2.5 w-2.5 rounded-full bg-indigo-600" />
              <h1 className="text-lg font-semibold">Breadth-First Search (BFS) Visualizer</h1>
            </div>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
              Build a graph, run BFS, and step through queue/visited updates with animations.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <DarkModeToggle />
            <select
              className="rounded-md border border-gray-300 bg-white px-2 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
              value={selectedExampleId}
              onChange={(e) => setSelectedExampleId(e.target.value as typeof selectedExampleId)}
            >
              {examples.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="rounded-md bg-gray-900 px-3 py-2 text-sm text-white hover:opacity-90 dark:bg-gray-100 dark:text-gray-900"
              onClick={() => setGraph(activeExample.build())}
            >
              Load
            </button>
          </div>
        </header>

        <main className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_380px]">
          <section className="rounded-xl border border-gray-200 bg-white p-2 shadow-sm dark:border-gray-800 dark:bg-gray-900/40">
            <GraphEditor />
          </section>

          <aside className="space-y-4">
            <section className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm dark:border-gray-800 dark:bg-gray-900/40">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold">Controls</h2>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Step {steps.length ? currentStepIndex + 1 : 0}/{steps.length}
                </div>
              </div>
              <BFSControls />
            </section>

            <section className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm dark:border-gray-800 dark:bg-gray-900/40">
              <h2 className="text-sm font-semibold">Legend</h2>
              <Legend />
            </section>

            <section className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm dark:border-gray-800 dark:bg-gray-900/40">
              <h2 className="text-sm font-semibold">Explanation</h2>
              <ExplanationPanel />
            </section>
          </aside>
        </main>

        <section className="mt-4 rounded-xl border border-gray-200 bg-white p-2 shadow-sm dark:border-gray-800 dark:bg-gray-900/40">
          <BFSTreeView />
        </section>
      </div>
    </div>
  )
}

