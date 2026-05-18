---
project: foosball-tauri
tech_stack:
  - Tauri v2
  - React
  - TypeScript
  - Vite
  - TailwindCSS
  - TanStack Query
mode: setup
workflow:
  autonomy: supervised
team:
  architect: 1
  frontend: 2
  designer: 1
  qa: 1
  prototyper: 1
agents:
  frontend:
    - name: frontend-ui
      owns:
        - src/components/
        - src/pages/
        - src/layouts/
    - name: frontend-api
      owns:
        - src/api/
        - src/hooks/
    - name: frontend-reviewer
      reviewer: true
---

# Foosball Tauri (Frontend Mobile)

## Contesto e obiettivo
Sviluppare un'applicazione frontend nativa e mobile-friendly per il sistema Foosball aziendale, da utilizzare prevalentemente dal telefono durante la pausa pranzo. L'app sfrutterà Tauri (v2) per generare build leggere e performanti per dispositivi mobile (iOS/Android), comunicando con le API backend esistenti documentate in `docs/api.yaml`.

## Scope (cosa SI fa)
- Setup di un progetto Tauri v2 configurato per target Mobile.
- Interfaccia UI/UX ottimizzata "mobile-first" (es. bottom navigation bar, tap target ampi, dark/light theme).
- Autenticazione: 
  - Integrazione con il flusso Azure SSO esposto dall'API.
  - Gestione sicura dei JWT (Access Token e Refresh Token) e implementazione del token refresh automatico (`/auth/refresh`).
- Funzionalità utente:
  - Creazione partite (1v1, 2v2, 4v4).
  - Aggiunta giocatori agli slot.
  - Inserimento risultato e flusso di conferma (quorum).
  - Consultazione delle leaderboard (Utenti e Coppie) con filtri temporali.
  - Visualizzazione e modifica base del proprio profilo.
- Funzionalità admin:
  - UI dedicata agli admin per override risultati di partite già confermate o eliminazione partite.
- Generazione/integrazione del client API in base alla specifica OpenAPI (`docs/api.yaml`).

## Non-scope (cosa NON si fa)
- Modifiche al backend (tutta la logica di business, le regole di quorum e conteggio vittorie risiedono nel servizio backend).
- Nessuna applicazione web pura: il target principale è Tauri Mobile.

## Utenti / attori
- **Utenti (Giocatori)**: usano l'app mobile per registrare le partite di calcetto, confermare i risultati e controllare le classifiche.
- **Amministratori**: accedono alle funzioni extra (correzione errori) abilitate dal flag `is_admin` restituito dal backend.

## Vincoli tecnici
- **Framework Tauri**: Versione 2, con supporto mobile esplicito.
- **Frontend Core**: React + TypeScript + Vite.
- **Gestione Stato/API**: TanStack Query (React Query) per caching, invalidazione, fetching dati e ottimizzazione della UX in caso di connessione altalenante.
- **Styling**: TailwindCSS per uno sviluppo rapido di interfacce responsive.
- **Sicurezza**: Archiviazione sicura dei token (utilizzando i plugin di Tauri per il secure storage nativo del dispositivo).
- I client HTTP (Axios o Fetch) devono intercettare gli errori 401 e tentare il refresh del token automaticamente prima di rimandare l'utente al login.

## Definition of Done
- Progetto Tauri inzializzato e buildabile con successo per simulatore iOS / Android.
- UI completa e aderente ai requisiti mobile-first.
- Login SSO Azure funzionante, con stato di sessione e refresh automatico dei token.
- Tutti i flussi utente previsti implementati e collegati alle relative API.
- Gestione degli errori lato API (es. mostrare toast in caso di errori dal server, es. `MATCH_ALREADY_CONFIRMED`).
- Test e2e e unitari sui componenti critici passati.
- Documentazione/README aggiornata con le istruzioni per buildare e simulare in locale per mobile.
