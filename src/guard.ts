/**
 * 请求闸门：插件注册的是 exact 路由，宿主 webserver 在命中 exact 后**不再**
 * 走 `dsh-client-connection` 的 `/api` 前缀闸门（鉴权/来源栅栏都在那里）。
 * 也就是说，不自己拦一道，本插件的接口对任何本机进程、以及经隧道暴露出去的
 * 公网请求都是敞开的 —— 而这里有 `exec/start`，能起真实 agent 会话。
 *
 * 两道防线，按优先级：
 * 1. 宿主自己的闸门 `ctx.get('connection').requestRejection(req)`（0.2.x 起
 *    提供）：返回状态码 = 拒绝，undefined = 放行。它同时覆盖栅栏与浏览器登录。
 * 2. 宿主没有该服务时（老版本）退化成同源栅栏：Host 必须回环或已声明、
 *    `sec-fetch-site` 不能是 cross-site、Origin 与 Host 必须同源。
 *
 * 没有 Origin 的请求（curl、脚本、agent 工具）不是网页发起的，栅栏按
 * 宿主同样的理由放行；真正的纵深防御是第 1 层。
 * @module dsh-session-attention/guard
 */

import type { IncomingMessage, ServerResponse } from 'node:http'

/** 宿主 connection 服务的局部类型（只用到这两项，避免硬依赖宿主包）。 */
export interface ConnectionFace {
  trustedHosts?: readonly string[]
  requestRejection?: (request: unknown) => number | undefined
}

/** 闸门：返回状态码表示拒绝，undefined 表示放行。 */
export type Gate = (req: IncomingMessage) => number | undefined

const LOOPBACK = new Set(['127.0.0.1', 'localhost', '[::1]', '::1'])

/** 从 `host:port` 或 `[::1]:port` 里取出主机名（小写、去端口）。 */
function authorityOf(authority: string): string {
  const lower = authority.trim().toLowerCase()
  if (lower.startsWith('[')) {
    const end = lower.indexOf(']')
    return end < 0 ? lower : lower.slice(0, end + 1)
  }
  const colon = lower.lastIndexOf(':')
  return colon < 0 ? lower : lower.slice(0, colon)
}

function trusted(name: string, trustedHosts: readonly string[] | undefined): boolean {
  if (trustedHosts === undefined) return false
  return trustedHosts.some((entry) => entry.trim().toLowerCase() === name)
}

/** 构造闸门。`getConnection` 每次调用都重新取，宿主服务可能是后挂上的。 */
export function makeGate(getConnection: () => ConnectionFace | undefined): Gate {
  return (req: IncomingMessage): number | undefined => {
    const connection = getConnection()
    const gate = connection?.requestRejection
    if (typeof gate === 'function') {
      try {
        const status = gate.call(connection, req)
        return typeof status === 'number' ? status : undefined
      } catch {
        // 闸门自己抛错 = 没有放行任何人。放行会把宿主 bug 变成敞口。
        return 403
      }
    }
    return sameOriginOnly(req, connection)
  }
}

/** 宿主没有闸门时的兜底：只认回环/已声明 Host + 同源 Origin。 */
function sameOriginOnly(req: IncomingMessage, connection: ConnectionFace | undefined): number | undefined {
  const hostHeader = req.headers.host
  const host = hostHeader === undefined ? undefined : authorityOf(hostHeader)
  // 没有 Host 说明不是网页发起的（或代理剥掉了），不据此拒绝。
  if (host !== undefined && !LOOPBACK.has(host) && !trusted(host, connection?.trustedHosts)) return 403
  if (req.headers['sec-fetch-site'] === 'cross-site') return 403
  const origin = req.headers.origin
  if (typeof origin === 'string' && origin !== '' && origin !== 'null') {
    let originHost: string
    try {
      originHost = authorityOf(new URL(origin).host)
    } catch {
      return 403
    }
    if (host !== undefined && originHost !== host) return 403
  }
  return undefined
}

/** 被拒绝就地回包并返回 true；放行返回 false。 */
export function refuseUntrusted(gate: Gate, req: IncomingMessage, res: ServerResponse): boolean {
  const status = gate(req)
  if (status === undefined) return false
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
  res.end(JSON.stringify({
    ok: false,
    error: status === 401 ? 'unauthorized' : 'untrusted-origin',
    hint: status === 401
      ? '需要先登录 DSH：请用 dsh 启动时打印的那个网址打开页面。 / DSH login required.'
      : '请求来自不受信任的地址。 / Untrusted origin.',
  }))
  return true
}
