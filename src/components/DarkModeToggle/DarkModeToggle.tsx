import { useEffect, useState } from 'react'

export default function DarkModeToggle() {
  const [dark, setDark] = useState(false)

  useEffect(() => {
    const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)')?.matches
    const stored = localStorage.getItem('bfs-visualizer-theme')
    const next = stored ? stored === 'dark' : Boolean(prefersDark)
    setDark(next)
    if (next) document.documentElement.classList.add('dark')
  }, [])

  return (
    <button
      type="button"
      className="rounded-md bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-800 hover:opacity-90 dark:bg-gray-800 dark:text-gray-100"
      onClick={() => {
        setDark((d) => {
          const next = !d
          localStorage.setItem('bfs-visualizer-theme', next ? 'dark' : 'light')
          if (next) document.documentElement.classList.add('dark')
          else document.documentElement.classList.remove('dark')
          return next
        })
      }}
    >
      {dark ? 'Dark' : 'Light'}
    </button>
  )
}

