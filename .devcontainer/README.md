# Guida all'avvio del Devcontainer per Tauri

Questa guida descrive i passaggi necessari per creare e avviare un'applicazione Tauri all'interno del devcontainer.

## 1. Creazione del progetto
Crea una nuova app Tauri ed estrai i file nella directory corrente:
```bash
npm create tauri-app@latest
mv tauri-app/* ./
```

## 2. Installazione delle dipendenze
Installa i pacchetti necessari per il progetto:
```bash
npm install
```

## 3. Connessione al dispositivo Android
Connetti ADB all'host Docker per comunicare con il dispositivo o l'emulatore Android:
```bash
adb connect host.docker.internal:5555
```

## 4. Avvio dell'applicazione
Avvia l'ambiente di sviluppo per Android specificando il socket del server ADB:
```bash
ADB_SERVER_SOCKET=tcp:host.docker.internal:5037 npm run tauri android dev
```
