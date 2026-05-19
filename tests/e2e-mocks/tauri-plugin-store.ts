/**
 * Browser stub for @tauri-apps/plugin-store
 * Used in e2e tests where Tauri runtime is not available.
 * Backs store data with sessionStorage so auth tokens survive page navigation.
 */

const STORE_KEY_PREFIX = '__e2e_tauri_store__'

class BrowserStore {
  private prefix: string

  constructor(filename: string) {
    this.prefix = `${STORE_KEY_PREFIX}${filename}_`
  }

  async get<T = unknown>(key: string): Promise<T | null> {
    const raw = sessionStorage.getItem(`${this.prefix}${key}`)
    if (raw === null) return null
    try {
      return JSON.parse(raw) as T
    } catch {
      return raw as unknown as T
    }
  }

  async set(key: string, value: unknown): Promise<void> {
    sessionStorage.setItem(`${this.prefix}${key}`, JSON.stringify(value))
  }

  async delete(key: string): Promise<void> {
    sessionStorage.removeItem(`${this.prefix}${key}`)
  }

  async save(): Promise<void> {
    // no-op in browser
  }

  async clear(): Promise<void> {
    const keys = Object.keys(sessionStorage).filter((k) => k.startsWith(this.prefix))
    keys.forEach((k) => sessionStorage.removeItem(k))
  }
}

export async function load(filename: string, _options?: unknown): Promise<BrowserStore> {
  return new BrowserStore(filename)
}
