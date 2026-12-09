/**
 * 会话注意力 HTTP 路由：/api/attention/* JSON 端点，外加 /api/attention/events
 * SSE 事件流（请求状态 / 会话提醒 / 活动快照实时推送）与会话声道自定义音效文件。
 * host 用 ctx.webServer.register 注册这些 exact 路由。
 * @module dsh-session-attention/routes
 */

import type { IncomingMessage, ServerResponse } from 'node:http'
import { existsSync, mkdirSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { ActivitySource } from './activity.js'
import type { AttentionSource } from './attention.js'
import type { AttentionService } from './service.js'
import { attentionDir, legacyTodoReminderDir } from './settings.js'
import { refuseUntrusted, type Gate } from './guard.js'
import type { AttentionSettings, BallSettings, PushMessage } from './types.js'

/** webServer 路由描述（局部类型，避免 host 运行时依赖 @deepseek-ai/dsh-host-webserver）。 */
export interface WebRoute {
  kind: 'exact' | 'prefix'
  path: string
  handler(req: IncomingMessage, res: ServerResponse): void | Promise<void>
}

/** Browser-facing base path. */
export const ATTENTION_API_PREFIX = '/api/attention'

function json(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(body))
}

function requireMethod(req: IncomingMessage, res: ServerResponse, method: string): boolean {
  if (req.method === method) return true
  json(res, 405, { ok: false, error: 'method-not-allowed' })
  return false
}

function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks: Buffer[] = []
    req.on('data', (chunk: Buffer) => {
      size += chunk.length
      if (size > 64 * 1024) {
        reject(new Error('body-too-large'))
        queueMicrotask(() => req.destroy())
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({})
        return
      }
      try {
        const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'))
        resolve(typeof parsed === 'object' && parsed !== null ? parsed as Record<string, unknown> : {})
      } catch {
        reject(new Error('invalid-json'))
      }
    })
    req.on('error', reject)
  })
}

/** GET 路由封装。 */
function getRoute(path: string, run: () => unknown): WebRoute {
  return {
    kind: 'exact',
    path,
    handler: (req: IncomingMessage, res: ServerResponse): void => {
      if (!requireMethod(req, res, 'GET')) return
      try {
        json(res, 200, run())
      } catch (error) {
        json(res, 500, { ok: false, error: error instanceof Error ? error.message : String(error) })
      }
    },
  }
}

/** POST 路由封装（body 传入 run）。 */
function postRoute(path: string, run: (body: Record<string, unknown>) => unknown): WebRoute {
  return {
    kind: 'exact',
    path,
    handler: (req: IncomingMessage, res: ServerResponse): Promise<void> => {
      if (!requireMethod(req, res, 'POST')) return Promise.resolve()
      return readJsonBody(req).then(
        (body) => {
          try {
            json(res, 200, run(body))
          } catch (error) {
            json(res, 400, { ok: false, error: error instanceof Error ? error.message : String(error) })
          }
        },
        (error) => {
          json(res, 400, { ok: false, error: error instanceof Error ? error.message : String(error) })
        },
      )
    },
  }
}

/** SSE 事件流：连接即推送状态 + 活动快照，之后状态 / 会话提醒 / 活动变化实时推送。 */
function sseRoute(service: AttentionService, attention: AttentionSource, activity: ActivitySource): WebRoute {
  return {
    kind: 'exact',
    path: `${ATTENTION_API_PREFIX}/events`,
    handler: (req: IncomingMessage, res: ServerResponse): void => {
      if (req.method !== 'GET') {
        json(res, 405, { ok: false, error: 'method-not-allowed' })
        return
      }
      res.writeHead(200, {
        'content-type': 'text/event-stream; charset=utf-8',
        'cache-control': 'no-cache, no-transform',
        'connection': 'keep-alive',
      })
      res.write(': connected\n\n')
      const send = (message: PushMessage): void => {
        try {
          res.write(`data: ${JSON.stringify(message)}\n\n`)
        } catch {
          // 连接已断，忽略。
        }
      }
      send({ type: 'state', state: service.state() })
      send({ type: 'activity', activity: activity.snapshot() })
      const unsubscribeState = service.subscribe((state) => send({ type: 'state', state }))
      const unsubscribeAttention = attention.subscribe((attentionEvent) => send({ type: 'attention', attention: attentionEvent }))
      const unsubscribeActivity = activity.subscribe((activityState) => send({ type: 'activity', activity: activityState }))
      const cleanup = (): void => {
        unsubscribeState()
        unsubscribeAttention()
        unsubscribeActivity()
      }
      req.on('close', cleanup)
      res.on('close', cleanup)
    },
  }
}

/** 自定义音效文件扩展名 → mime，按顺序取第一个存在的。 */
const SOUND_EXTENSIONS: Array<{ ext: string; mime: string }> = [
  { ext: 'mp3', mime: 'audio/mpeg' },
  { ext: 'wav', mime: 'audio/wav' },
  { ext: 'ogg', mime: 'audio/ogg' },
  { ext: 'm4a', mime: 'audio/mp4' },
]

/**
 * 会话声道自定义音效路由：先找本模块目录 `$DSH_HOME/session-attention/session.*`，
 * 再回退到旧插件目录 `$DSH_HOME/todo-reminder/session.*`（拆分前放的文件继续有效），
 * 都没有则 404 —— 客户端会退回内置合成音。
 */
function soundRoute(): WebRoute {
  const candidates = SOUND_EXTENSIONS.map((e) => ({ file: `session.${e.ext}`, mime: e.mime }))
  return {
    kind: 'exact',
    path: `${ATTENTION_API_PREFIX}/sound`,
    handler: (req: IncomingMessage, res: ServerResponse): Promise<void> | void => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405)
        res.end()
        return
      }
      const dirs = [attentionDir(), legacyTodoReminderDir()]
      for (const dir of dirs) {
        for (const candidate of candidates) {
          const file = join(dir, candidate.file)
          if (!existsSync(file)) continue
          return readFile(file).then(
            (body) => {
              res.writeHead(200, {
                'content-type': candidate.mime,
                'content-length': String(body.byteLength),
                'cache-control': 'no-cache',
              })
              if (req.method === 'HEAD') {
                res.end()
                return
              }
              res.end(body)
            },
            () => {
              res.writeHead(404)
              res.end()
            },
          )
        }
      }
      res.writeHead(404)
      res.end()
    },
  }
}


/**
 * 打开本插件的数据目录（自定义音效就放这里）。
 * 只打开插件自己的固定目录，不接受任何入参，因此没有路径注入面。
 */
function openDirRoute(): WebRoute {
  return {
    kind: 'exact',
    path: `${ATTENTION_API_PREFIX}/open-dir`,
    handler: (req: IncomingMessage, res: ServerResponse): void => {
      if (!requireMethod(req, res, 'POST')) return
      const dir = attentionDir()
      try {
        mkdirSync(dir, { recursive: true })
        // 跨平台：Windows 用资源管理器，macOS 用 open，Linux 用 xdg-open。
        const opener = process.platform === 'win32' ? 'explorer.exe' : process.platform === 'darwin' ? 'open' : 'xdg-open'
        const child = spawn(opener, [dir], { detached: true, stdio: 'ignore' })
        // 必须挂 error 监听：spawn 失败会 emit 'error'，没人接就是未捕获异常，
        // 直接把 host 进程带下去。
        child.on('error', (error) => {
          console.warn('[dsh-session-attention] 打开文件夹失败:', error.message)
        })
        child.unref()
        json(res, 200, { ok: true, dir })
      } catch (error) {
        json(res, 500, { ok: false, error: error instanceof Error ? error.message : String(error) })
      }
    },
  }
}
/** 构建完整路由族。 */
export function makeAttentionRoutes(service: AttentionService, attention: AttentionSource, activity: ActivitySource, gate?: Gate): WebRoute[] {
  return buildAttentionRoutes(service, attention, activity, gate)
}

/**
 * 宿主对 exact 路由不做 `/api` 闸门校验（命中即执行），所以插件自己补一道：
 * 否则任何本机进程、以及经隧道暴露出去的公网请求都能读写设置与音效。
 */
export function buildAttentionRoutes(service: AttentionService, attention: AttentionSource, activity: ActivitySource, gate?: Gate): WebRoute[] {
  const routes = makeAttentionRoutesCore(service, attention, activity)
  if (gate === undefined) return routes
  return routes.map((route) => ({
    ...route,
    handler: (req: IncomingMessage, res: ServerResponse): void | Promise<void> => {
      if (refuseUntrusted(gate, req, res)) return
      return route.handler(req, res)
    },
  }))
}

function makeAttentionRoutesCore(service: AttentionService, attention: AttentionSource, activity: ActivitySource): WebRoute[] {
  return [
    getRoute(`${ATTENTION_API_PREFIX}/state`, () => service.state()),

    sseRoute(service, attention, activity),

    openDirRoute(),

    soundRoute(),

    postRoute(`${ATTENTION_API_PREFIX}/set-settings`, (body) => {
      const raw = (typeof body.settings === 'object' && body.settings !== null ? body.settings : {}) as Record<string, unknown>
      const settings = service.setSettings({
        ...(typeof raw.attention === 'object' && raw.attention !== null
          ? { attention: raw.attention as Partial<AttentionSettings> }
          : {}),
        ...(typeof raw.ball === 'object' && raw.ball !== null
          ? { ball: raw.ball as Partial<BallSettings> }
          : {}),
      })
      return { ok: true, settings }
    }),
  ]
}
