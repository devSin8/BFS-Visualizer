import type { BfsNodeStatus } from '../../bfs/types'

const items: Array<{ status: BfsNodeStatus; label: string; className: string }> = [
  { status: 'unvisited', label: 'Unvisited', className: 'bg-gray-300 dark:bg-gray-700 border-gray-400 dark:border-gray-600' },
  { status: 'inQueue', label: 'In Queue', className: 'bg-yellow-400 border-yellow-500' },
  { status: 'visited', label: 'Visited', className: 'bg-green-400 border-green-600' },
  { status: 'current', label: 'Current', className: 'bg-blue-500 border-blue-700' },
]

export default function Legend() {
  return (
    <div className="space-y-2">
      {items.map((it) => (
        <div key={it.status} className="flex items-center gap-2">
          <div className={`h-4 w-4 rounded-full border ${it.className}`} />
          <div className="text-xs font-semibold">{it.label}</div>
        </div>
      ))}
    </div>
  )
}

