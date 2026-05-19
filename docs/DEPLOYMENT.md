# Deployment Guide

This document covers building and distributing the Foosball Aziendale Tauri app for desktop, Android, and iOS.

---

## Build Prerequisites

| Tool | Purpose |
|------|---------|
| Node.js 20+ | Frontend build |
| Rust (stable) | Tauri core compilation |
| Android Studio + NDK | Android builds |
| Xcode + iOS SDK (macOS) | iOS builds |
| `@tauri-apps/cli` | Included in `devDependencies`; invoked via `npm run tauri` |

Install the Rust toolchain:
```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

Install Tauri mobile targets (run once):
```bash
# Android
rustup target add aarch64-linux-android armv7-linux-androideabi x86_64-linux-android i686-linux-android

# iOS (macOS only)
rustup target add aarch64-apple-ios x86_64-apple-ios aarch64-apple-ios-sim
```

---

## Environment Variables

Create a `.env.local` file (never commit this file):

```bash
cp .env.local.example .env.local
```

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_API_BASE_URL` | Yes | Full base URL of the foosball-api, e.g. `https://api.example.com/api/v1` |
| `VITE_AUTH_MOCK` | No | Set to `true` for development only. Must be absent or `false` in production. |

Vite bakes `VITE_*` variables into the frontend bundle at build time. Changing them requires a rebuild.

---

## Production Build

### Frontend only (Vite)

```bash
npm run build
```

Outputs to `dist/`. Type-checks with `vue-tsc` before bundling. Bundle target: main chunk < 200 KB gzip.

### Desktop (all platforms)

```bash
npm run tauri build
```

Produces platform installers in `src-tauri/target/release/bundle/`:
- **macOS**: `.dmg` and `.app`
- **Windows**: `.msi` and `.exe` (NSIS)
- **Linux**: `.deb` and `.AppImage`

### Android

```bash
npm run tauri android build
```

Produces a signed `.apk` / `.aab` in `src-tauri/gen/android/app/build/outputs/`. A signing keystore must be configured in `src-tauri/gen/android/` before a release build. See the [Tauri Android signing guide](https://v2.tauri.app/distribute/sign/android/).

### iOS (macOS only)

```bash
npm run tauri ios build
```

Produces a `.ipa` in `src-tauri/gen/apple/build/`. Requires an Apple Developer account, provisioning profile, and signing certificate configured in Xcode. See the [Tauri iOS signing guide](https://v2.tauri.app/distribute/sign/ios/).

---

## Tauri Configuration (tauri.conf.json)

Key settings in `src-tauri/tauri.conf.json`:

| Field | Value | Notes |
|-------|-------|-------|
| `productName` | `Foosball Aziendale` | Display name in OS app launchers |
| `identifier` | `com.foosball.app` | Bundle ID — must match provisioning profile for iOS/Android |
| `version` | `0.1.0` | Bump for each release |
| `app.windows[0].width/height` | `390 x 844` | iPhone 14 portrait size for desktop dev window |
| `bundle.targets` | `"all"` | Builds all targets for the current platform |
| `plugins.deep-link.mobile` | `[{ "scheme": "foosball", "host": "auth" }]` | Handles `foosball://auth/callback` deep link from Azure SSO |

### Content Security Policy

The CSP is set in `app.security.csp`:

```
default-src 'self';
connect-src https://foosball-api.example.com;
script-src 'self' 'wasm-unsafe-eval';
style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
font-src https://fonts.gstatic.com
```

**Before deploying to production**: update `connect-src` to the real production API domain. The placeholder value (`foosball-api.example.com`) must be replaced. Any API request to a domain not listed in `connect-src` will be blocked by the WebView.

To update, edit `src-tauri/tauri.conf.json`:
```json
"csp": "default-src 'self'; connect-src https://YOUR-REAL-API-DOMAIN; ..."
```

Then rebuild the app.

---

## Deep Link Registration (Azure AD)

The mobile auth flow (Flusso B, CR-001) requires `foosball://auth/callback` to be registered as a redirect URI in the Azure AD application registration. This must be configured in the Azure portal by the foosball-api team before mobile auth can work end-to-end in production.

The Tauri deep-link plugin is already configured on the frontend side (`plugins.deep-link.mobile` in `tauri.conf.json`). No additional frontend configuration is required.

---

## Rust Dependencies (Cargo.toml)

```toml
[dependencies]
tauri = { version = "2", features = [] }
tauri-plugin-store = "2"
tauri-plugin-deep-link = "2"
tauri-plugin-opener = "2"
serde = { version = "1", features = ["derive"] }
serde_json = "1"
```

The Rust layer is intentionally thin. `lib.rs` registers the three plugins and handles the deep-link event emission to the frontend. No custom `#[tauri::command]` functions are defined.

---

## Notes for CI/CD

- Run `npm run build` (type-check + Vite) before invoking `tauri build` — Tauri will not type-check TypeScript.
- `VITE_API_BASE_URL` must be set in the CI environment or `.env.production` file before the build step.
- `VITE_AUTH_MOCK` must NOT be set (or must be `false`) in any production build pipeline.
- Tauri CLI is installed as a local devDependency; invoke it as `npm run tauri` (not `cargo tauri`) to ensure the correct version is used.
