/**
 * dsh-session-attention 浏览器半：注入样式，注册外壳的三个官方座位 ——
 * 侧边栏「提醒」行、设置面板页、全局浮层（提醒 toast + 会话活动悬浮球）。
 * 另外把「会话标题解析」与「点击跳转会话」两项能力登记给浮层使用。
 * 失败策略：座位注册异常只记录、不抛出（外部插件不得拖垮 GUI 启动）。
 * @module dsh-session-attention/client
 */

import { registerOverlay, registerPanel } from './panel-seat.tsx'
import { resolveSessionRow, setSessionOpener, setSessionTitleResolver, type SessionTarget } from './session-nav.ts'
import { attachLocale } from './i18n.ts'
import { injectStyles } from './styles.ts'

/** 依赖的外壳服务：会话列表（取标题）、ui-workspace（跳会话）、官方座位、布局。 */
export const inject = ['sessions', 'uiWorkspace', 'slots', 'layout']

/** 客户端上下文最小接口。 */
export interface AttentionClientContext {
  readonly sessions?: unknown
  /** 官方座位服务（0.2 起）；缺席时什么都不注册（座位不可用就不显示，不假装正常）。 */
  readonly slots: { inject(key: string, callback: () => () => void): () => void, register(options: Record<string, unknown>, component: unknown): () => void }
  /** cordis 上下文取值（本插件只取 layout）。 */
  readonly get?: (name: string) => unknown
  /**
   * ui-workspace 客户端服务（DSH 0.2 起的官方主视图切换入口）。
   * 缺席时退回「委托侧边栏行点击」的老办法。
   */
  readonly uiWorkspace?: { openSession?: (target: string) => void }
}

export function apply(ctx: AttentionClientContext): () => void {
  injectStyles()
  const disposers: Array<() => void> = []
  const locale = (ctx as { get?: (name: string) => unknown }).get?.('locale')
  disposers.push(attachLocale(locale as never))

  // 会话标题：DSH 0.2 起 host 侧拿不到标题，真正的来源是客户端会话列表（侧边栏同源）。
  disposers.push(setSessionTitleResolver((sessionId: string): string | undefined => {
    const list = (ctx.sessions as {
      list?: { getSnapshot?: () => { byId?: Record<string, { title?: string, blank?: boolean }> } }
    } | undefined)?.list
    const row = list?.getSnapshot?.()?.byId?.[sessionId]
    if (row === undefined || row.blank === true) return undefined
    const title = typeof row.title === 'string' ? row.title.trim() : ''
    return title === '' ? undefined : title
  }))

  // 先登记跳转能力，再挂 UI，保证首帧就知道会话可点。
  disposers.push(setSessionOpener((target: SessionTarget): boolean | Promise<boolean> => {
    // 首选：官方 uiWorkspace.openSession(sessionId)。它内部走 replaceMain 并自行管理
    // 主视图引用，因此**不要求那个会话此刻能在侧边栏里被看见**（工作区收起也行）。
    // 服务未注册时读取本身也可能抛，所以连读取一起兜住。
    let service: { openSession?: (target: string) => void } | undefined
    try { service = ctx.uiWorkspace } catch { service = undefined }
    if (service !== undefined && typeof service.openSession === 'function') {
      try {
        service.openSession(target.sessionId)
        console.info('[dsh-session-attention] 已走官方接口跳转会话', target.sessionId)
        return true
      } catch (error) {
        console.warn('[dsh-session-attention] uiWorkspace.openSession 失败，退回侧边栏点击', error)
      }
    }
    // 兜底：委托官方侧边栏行点击（服务缺席 / 旧版本时）。
    return (async (): Promise<boolean> => {
      for (let attempt = 0; attempt < 2; attempt += 1) {
        const row = resolveSessionRow(target)
        if (row !== undefined) {
          const clickable = row.querySelector<HTMLElement>('button, [role="button"]') ?? row
          clickable.click()
          return true
        }
        await new Promise((resolve) => { window.setTimeout(resolve, 16) })
      }
      console.warn('[dsh-session-attention] 侧边栏里定位不到该会话行，跳转失败', target.sessionId, target.title)
      return false
    })()
  }))

  // 面板 = 外壳官方座位（sidebar.panellist 行 + main 页面），单一实现。
  // 不保留 DOM 注入回退：回退会静默接管，让人以为修好了，实际一直跑旧路径 ——
  // 重复入口、灰底、✕ 关不掉，全是它造成的。座位不可用时宁可不显示，也不假装正常。
  try { disposers.push(registerPanel(ctx)) } catch (error) { console.error('[dsh-session-attention] 面板座位注册失败:', error) }
  try { disposers.push(registerOverlay(ctx)) } catch (error) { console.error('[dsh-session-attention] 悬浮层注册失败:', error) }

  /** 统一清理：幂等（splice 后为空即无事），dispose 事件与返回值共用。 */
  const cleanup = (): void => {
    for (const dispose of disposers.splice(0)) {
      try { dispose() } catch { }
    }
  }

  // 外壳停用插件时不一定调用返回的清理函数（表现：关掉插件后右侧悬浮窗仍在），
  // 顺手订阅 cordis 的 dispose 事件兜住；上下文不支持就忽略。
  try {
    const onDispose = (ctx as any).on
    if (typeof onDispose === 'function') onDispose.call(ctx, 'dispose', cleanup)
  } catch { }

  return cleanup
}
