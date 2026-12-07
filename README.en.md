# dsh-session-attention

**The moment the agent finishes, you know.** Get notified when a turn completes, when the agent asks you a question, or when an approval is requested — plus an active-session orb in the corner so you can see what DSH is doing.

![npm](https://img.shields.io/npm/v/dsh-session-attention)
![license](https://img.shields.io/npm/l/dsh-session-attention)
![dsh](https://img.shields.io/badge/dsh-%3E%3D0.2.0--rc.2-blue)
![compat](https://github.com/Meltllsy/dsh-session-attention/actions/workflows/compat.yml/badge.svg)

![Panel](docs/panel.png)

![Demo](docs/demo.gif)

## Install

```bash
dsh plugin --profile desktop add dsh-session-attention
```

Use `web` instead of `desktop` for the browser profile — same plugin, same settings file.

## What it does

- **Three notification kinds, switchable separately**: turn completed (`turn/end` + `completed`), the agent asked you something (`ask_user_question`), approval requested (`approval/asked`). In-page rich toast; when the tab is in the background it becomes a **native system notification**, and clicking it jumps back to that session.
- **Only bothers you when you look away**: no system notification while the page is visible.
- **Reminder sound**: volume and timbre adjustable with preview; drop in a custom file or fall back to the built-in synth.
- **Active-session orb**: draggable, bottom-right, lists active sessions (thinking / running a tool / waiting for you), newest first, up to 5, pulsing when busy; click to jump to that session. Picture-in-picture window included.
- **Sidebar "提醒" entry**: per-kind switches, volume/timbre/preview, notification permission status, orb settings.

## Limitations (up front)

1. **A UI must be running.** The host decides (it subscribes to `turn/end`, `approval/asked`, …), but delivery needs an attached DSH UI. Notifications that fire while the UI is fully closed are **not replayed** — this is the main difference from [dsh-todo-reminder](https://github.com/Meltllsy/dsh-todo-reminder): a todo is about *something that will happen* and can wait; a session notification is about *something that just happened* and is useless later.
2. **No in-page sound when the page is fully closed.** Only the system notification fires, using the OS default alert sound (the browser API cannot attach a custom sound to a notification).
3. **System notifications need permission.** Allow DSH to notify, otherwise only the in-page toast appears.
4. **Seats come from the shell.** The sidebar entry, panel page and orb register into the shell's official slots (`sidebar.panellist` / `main` / `shell.overlay`). If a DSH shell stops declaring a seat, that part simply does not render — no error, no boot impact.
5. **Only DSH's own events.** Third-party agent frameworks and external processes are invisible to it.

## Settings and data

| Item | Location |
|---|---|
| Settings file | `$DSH_HOME/session-attention/settings.json` (atomic writes) |
| Custom sound | `$DSH_HOME/session-attention/session.{mp3,wav,ogg,m4a}` |
| Legacy location (still honoured) | `$DSH_HOME/todo-reminder/session.*` |
| Endpoints | `GET /api/attention/state`, `POST /api/attention/set-settings`, `GET /api/attention/events` (SSE), `GET /api/attention/sound` |

**One-time migration**: on first run, if this module has no settings file, it seeds from `settings.attention` / `settings.ball` in the old `$DSH_HOME/todo-reminder/todos.json` and writes immediately; the old file is left untouched, so rollback is safe.

## How sound is chosen

1. **Custom file first**: after any click in the page the audio context unlocks and `/api/attention/sound` is probed; a hit is decoded into an AudioBuffer.
2. **Built-in synth fallback**: otherwise WebAudio synthesises one of four timbres (info / success / warning / danger).
3. **System notification fallback**: if audio is not unlocked yet, the notification itself makes the sound (`silent: false`).

Audio unlocks automatically through a document-level gesture listener — click anywhere in DSH.

## Companion plugin

| Plugin | Owns |
|---|---|
| **dsh-session-attention** (this repo) | The agent's side: turn finished / asking you / approval needed, plus the active-session orb |
| [dsh-todo-reminder](https://github.com/Meltllsy/dsh-todo-reminder) | Your own items: global todos, due reminders, right-edge todo strip |

Data, settings, sound files and endpoints are fully separate; either installs and uninstalls alone.

## Compatibility

The plugin depends on a handful of DSH **internals** (service names, event names, seat names, client package format). DSH moves fast and those points do change. The repo ships a self-check:

```bash
npm run check:compat                         # inspect the locally installed DSH
node scripts/check-compat.mjs --from <dir>   # inspect a given directory (used by CI)
```

| DSH version | Result |
|---|---|
| `0.2.0-rc.2` | ✅ 15/15 |
| `0.2.1-alpha.2` | ✅ 15/15 |

The 15 points cover: client loader `__ModuleLoader__` and the `/plugins` asset route, `uiWorkspace.openSession`, the session-list `byId` snapshot, host `webServer` / `systemPrompt`, DOM classes `sessionRow` / `newSession` / `centerCol`, events `session/event` / `turn/end` / `approval/asked` / `tool/call`, and the `ask_user_question` tool. The script says which point and which feature each one breaks.

GitHub Actions runs it weekly (alpha included) and opens an issue on failure.

## Development

```bash
npm install
npm run build        # host half: tsc -> lib/
npm run build:client # client half: tsdown -> lib/client.js
npm run typecheck
npm run check:compat
```

The host half uses only `node:` built-ins (zero runtime dependencies); the client half is bundled by tsdown into a ModuleLoader client package and borrows React from the host runtime.

## License

Apache-2.0
