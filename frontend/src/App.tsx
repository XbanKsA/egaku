import { useEffect, useState } from 'react'

type HealthState =
  | { kind: 'loading' }
  | { kind: 'ok'; status: string }
  | { kind: 'error'; message: string }

function App() {
  const [health, setHealth] = useState<HealthState>({ kind: 'loading' })

  useEffect(() => {
    const controller = new AbortController()

    async function checkHealth() {
      try {
        const response = await fetch('/api/health', {
          signal: controller.signal,
        })
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }
        const data: { status: string } = await response.json()
        setHealth({ kind: 'ok', status: data.status })
      } catch (err) {
        if (controller.signal.aborted) return
        const message = err instanceof Error ? err.message : 'Request failed'
        setHealth({ kind: 'error', message })
      }
    }

    checkHealth()
    return () => controller.abort()
  }, [])

  return (
    <main>
      <h1>Egaku</h1>
      {health.kind === 'loading' && <p>Checking backend...</p>}
      {health.kind === 'ok' && (
        <p>
          Backend status: <code>{health.status}</code>
        </p>
      )}
      {health.kind === 'error' && (
        <p>Backend unreachable ({health.message})</p>
      )}
    </main>
  )
}

export default App