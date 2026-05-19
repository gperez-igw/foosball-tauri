/**
 * Browser stub for @tauri-apps/plugin-opener
 * In VITE_AUTH_MOCK=true mode, openUrl is a no-op:
 * the auth-callback event fires automatically from the mock code.
 */

export async function openUrl(_url: string): Promise<void> {
  // No-op in e2e — auth mock fires callback automatically
}

export async function openPath(_path: string): Promise<void> {
  // No-op in e2e
}
