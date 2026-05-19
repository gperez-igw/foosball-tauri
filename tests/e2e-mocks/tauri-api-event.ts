/**
 * Browser stub for @tauri-apps/api/event
 * Provides a simple in-browser event bus to simulate Tauri events.
 * The e2e login flow works as follows:
 *   1. App calls openUrl() (no-op stub above)
 *   2. App calls listen('auth-callback', handler)
 *   3. Our mock automatically fires the 'auth-callback' event after a short delay
 *      when VITE_AUTH_MOCK=true is detected
 */

type EventHandler<T> = (event: { payload: T }) => void

const listeners: Map<string, EventHandler<unknown>[]> = new Map()

export async function listen<T>(
  event: string,
  handler: EventHandler<T>
): Promise<() => void> {
  if (!listeners.has(event)) {
    listeners.set(event, [])
  }
  listeners.get(event)!.push(handler as EventHandler<unknown>)

  // Auto-fire auth-callback after 100ms when VITE_AUTH_MOCK=true
  if (event === 'auth-callback' && import.meta.env.VITE_AUTH_MOCK === 'true') {
    setTimeout(() => {
      const mockCallbackUrl = 'foosball://auth/callback?code=mock-e2e-code&state=mock-state'
      const handlers = listeners.get('auth-callback') ?? []
      handlers.forEach((h) => h({ payload: mockCallbackUrl }))
    }, 150)
  }

  return () => {
    const arr = listeners.get(event) ?? []
    const idx = arr.indexOf(handler as EventHandler<unknown>)
    if (idx !== -1) arr.splice(idx, 1)
  }
}

export async function emit(event: string, payload?: unknown): Promise<void> {
  const handlers = listeners.get(event) ?? []
  handlers.forEach((h) => h({ payload }))
}
