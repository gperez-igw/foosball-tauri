/**
 * Browser stub for @tauri-apps/plugin-deep-link
 */

export async function onOpenUrl(_handler: (urls: string[]) => void): Promise<() => void> {
  return () => {}
}
