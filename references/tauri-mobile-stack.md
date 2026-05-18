# Tauri v2 Mobile Stack Reference

Stack: Tauri v2 + iOS/Android targets + tauri-plugin-store + system browser auth

---

## Mobile Build Setup

### CORRECT — lib.rs pattern for mobile compatibility
```rust
// src-tauri/src/lib.rs
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_store::Builder::new().build())
        .invoke_handler(tauri::generate_handler![])
        .run(tauri::generate_context!())
        .expect("error while running application");
}

// src-tauri/src/main.rs — stays thin
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
fn main() { app_lib::run(); }
```

### CORRECT — Cargo.toml mobile targets
```toml
[dependencies]
tauri = { version = "2", features = ["macos-proxy"] }
tauri-plugin-store = "2"

[target.'cfg(mobile)'.dependencies]
tauri-plugin-deep-link = "2"
```

### Required Rust targets for mobile
```bash
# Android
rustup target add aarch64-linux-android armv7-linux-androideabi i686-linux-android x86_64-linux-android
# iOS (macOS only)
rustup target add aarch64-apple-ios x86_64-apple-ios aarch64-apple-ios-sim
```

---

## tauri.conf.json Mobile Configuration

### CORRECT — mobile window config
```json
{
  "app": {
    "windows": [{ "title": "Foosball", "width": 390, "height": 844 }],
    "security": { "csp": "default-src 'self'; connect-src https://api.example.com" }
  }
}
```

### AVOID — do NOT set `csp: null` in production
CSP null disables all content security policy.
Set explicit CSP allowing only your API domain and self.

---

## Deep Link / Auth Callback

### CORRECT — register deep link scheme in tauri.conf.json
```json
{
  "plugins": {
    "deep-link": {
      "mobile": [{ "scheme": "foosball", "host": "auth" }]
    }
  }
}
```

### Handle deep link in lib.rs
```rust
use tauri_plugin_deep_link::DeepLinkExt;
app.deep_link().on_open_url(|event| {
    // event.urls() contains the callback URL
    // Parse code/token from URL and emit to frontend
});
```

---

## tauri-plugin-store

### CORRECT — load store once, reuse
```ts
import { load } from '@tauri-apps/plugin-store'
// In auth composable, load once:
const store = await load('auth.bin', { autoSave: true })

// Store tokens
await store.set('accessToken', accessToken)
await store.set('refreshToken', refreshToken)
await store.save() // explicit save if autoSave not used

// Read tokens
const token = await store.get<string>('accessToken')

// Clear on logout
await store.delete('accessToken')
await store.delete('refreshToken')
```

### AVOID — do NOT call Store.load() on every token access
```ts
// BAD: creates a new store instance per call
async function getToken() {
  const store = await load('auth.bin')  // wasteful
  return store.get('accessToken')
}
// GOOD: load once in the composable init, reuse the reference
```

---

## IPC Pattern for This Project

This is a **frontend-only** app. The Tauri backend (Rust) provides only:
1. `tauri-plugin-store` — secure token storage
2. Deep link handling for SSO callback
3. `tauri-plugin-shell` / `tauri-plugin-opener` — open system browser for SSO

No custom Rust `#[tauri::command]` functions are needed.
All business logic runs in the Vue frontend via the external REST API.

---

## Capabilities for This Project

```json
// src-tauri/capabilities/default.json
{
  "identifier": "default",
  "windows": ["main"],
  "permissions": [
    "core:default",
    "store:allow-get",
    "store:allow-set",
    "store:allow-delete",
    "store:allow-load",
    "store:allow-save",
    "opener:allow-open-url"
  ]
}
```

---

## Common Mobile Build Pitfalls

| Pitfall | Cause | Fix |
|---------|-------|-----|
| `tauri android dev` fails | Missing NDK / Android SDK | Install via Android Studio SDK Manager |
| White screen on device | Wrong `devUrl` or firewall | Use `0.0.0.0` in vite config, check mobile IP |
| Plugins not working | Plugin not registered in `lib.rs` | Add `.plugin(...)` to Builder chain |
| Store file not found | `autoSave: false` and no `save()` call | Use `autoSave: true` or call `.save()` |
| Deep link not firing | Scheme not registered in `Info.plist` / `AndroidManifest` | Run `tauri ios init` / `tauri android init` after config change |
