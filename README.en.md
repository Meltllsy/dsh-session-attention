# dsh-session-attention

**The moment the agent finishes, you know.** Get notified when a turn completes, when the agent asks you a question, or when an approval is requested — **while you are not looking at the page** (system notification + sound). A collapsible active-session orb sits at the left edge so you can see what DSH is doing.

![npm](https://img.shields.io/npm/v/dsh-session-attention)
![license](https://img.shields.io/npm/l/dsh-session-attention)
![dsh](https://img.shields.io/badge/dsh-%3E%3D0.2.0--rc.2-blue)
![compat](https://github.com/Meltllsy/dsh-session-attention/actions/workflows/compat.yml/badge.svg)

## Install

```bash
dsh plugin --profile desktop add dsh-session-attention
```

Use `web` instead of `desktop` for the browser profile — same plugin, same settings file.

## What it does

- **Three notification kinds, switchable separately**: turn completed (`turn/end` + `completed`), the agent asked you something (`ask_user_question`), approval requested (`approval/asked`). **When the tab is hidden or in the background** it fires a native system notification plus the reminder sound; clicking it jumps back to that session.
- **Silent while you are watching**: with the page visible it shows nothing at all — that is the design, and also a limitation (see below).
- **Reminder sound**: volume and tone adjustable with preview; drop in a custom file or fall back to the built-in synth.
- **Active-session orb**: docked to the **left edge** by default (draggable anywhere), collapsible, lists active sessions (thinking / running a tool / waiting for you), newest first, up to 5, pulsing when busy; click to jump to that session.
- **Sidebar entry**: per-kind switches, volume/tone/preview, notification permission status, orb settings.

## Limitations (up front)

1. **Nothing happens while the page is visible.** `AttentionLayer` only fires when `document.visibilityState === 'hidden'`; there is no in-page toast and no sound otherwise. To see "did it just finish", look at the session list or the orb.
2. **If notification permission is denied, nothing happens either.** There is no in-page fallback — the toast this plugin used to advertise was removed in the 0.3.0 refactor.
3. **A UI must be running.** The host decides (it subscribes to `turn/end`, `approval/asked`, …), but delivery needs an attached DSH UI. Notifications that fire while the UI is fully closed are **not replayed** — the main difference from [dsh-todo-reminder](https://github.com/Meltllsy/dsh-todo-reminder): a todo is about *something that will happen* and can wait; a session notification is about *something that just happened* and is useless later.
4. **Multiple windows ring multiple times.** Each hidden window decides on its own; notifications dedupe by tag, **sound does not**.
5. **Do-not-disturb / focus modes swallow notifications** and the plugin cannot bypass them.
6. **No in-page sound when the page is fully closed.** Only the system notification fires, using the OS default alert sound (the browser API cannot attach a custom sound to a notification).
7. **Seats come from the shell.** The entry, panel page and orb register into the shell's official slots (`sidebar.panellist` / `main` / `shell.overlay`). If a DSH shell stops declaring a seat, that part simply does not render.
8. **Only DSH's own events.** Third-party agent frameworks and external processes are invisible to it.

## Settings and data

| Item | Location |
|---|---|
| Settings | `$DSH_HOME/session-attention/settings.json` (atomic writes; a corrupt file is backed up before defaults are used) |
| Custom sound | `$DSH_HOME/session-attention/session.{mp3,wav,ogg,m4a}` |
| Legacy location (still honoured) | `$DSH_HOME/todo-reminder/session.*` |
| Endpoints | `GET /api/attention/state`, `POST /api/attention/set-settings`, `GET /api/attention/events` (SSE), `GET /api/attention/sound`, `POST /api/attention/open-dir` |

Mutating routes and `open-dir` sit behind a same-origin fence (loopback Host or one listed in `connection.trustedHosts`, `sec-fetch-site` other than `cross-site`).

**One-time migration**: if the settings file is missing on first start, it seeds from `settings.attention` / `settings.ball` in the old `$DSH_HOME/todo-reminder/todos.json` and writes immediately; the old file is kept.

## How sound works

Custom file first (unlocked after any gesture on the page) → built-in synth → the system notification itself when audio is still locked.
Unlocking is automatic via a document-level gesture listener — click anywhere in DSH.

## Companion plugin

| Plugin | Owns |
|---|---|
| **dsh-session-attention** (this repo) | The agent's things: turn finished / question / approval, plus the active-session orb |
| [dsh-todo-reminder](https://github.com/Meltllsy/dsh-todo-reminder) | Your own things: global todos, due reminders, right-edge strip, handing work to an agent |

Settings, sound files and endpoints are fully independent; install or remove either one alone.

## Compatibility

```bash
npm run check:compat                         # check the locally installed DSH
node scripts/check-compat.mjs --from <dir>   # check a given directory (CI)
```

| Area | 0.2.0-rc.2 | 0.2.1-alpha.2 | 0.2.2+ |
|---|---|---|---|
| Three notification kinds / system notifications | ✅ | ✅ | ✅ |
| Orb / panel entry | ✅ | ✅ | ✅ |
| 15 internal dependency checks | 15/15 | 15/15 | 15/15 |

`check:compat` only verifies **string contracts** (service names, event names, class names, seat names, route prefixes) and prints `n/15 passed, k skipped, m failed`; a skip is **not** a pass.

## Development

```bash
npm install
npm run build        # host half: tsc → lib/
npm run build:client # client half: tsdown → lib/client.js
npm run typecheck
npm run check:compat
```

The host half depends on `node:` builtins only; the client half is bundled into a ModuleLoader package and borrows React from the host.

## License

Apache-2.0
