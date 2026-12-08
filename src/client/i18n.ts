/**
 * 客户端文案层：跟随 DSH 主界面语言（外壳 `locale` 服务），不猜操作系统语言。
 *
 * key 直接用界面上的中文原文 —— locale 的查找顺序是「当前语言 → fallback 链 →
 * common → 最后显示 key 本身」，所以没登记的条目自动回落中文，英文只维护一份差异词典。
 * 服务不存在（老版本 DSH）时按浏览器语言决定是否用英文词典。
 * @module dsh-session-attention/client/i18n
 */

import { useSyncExternalStore } from 'react'

/** locale 注册表里的命名空间。 */
const NS = 'dsh-session-attention'

/** 英文词典：key = 中文原文。 */
export const EN: Record<string, string> = {
  '思考中': 'Thinking',
  '执行中': 'Running',
  '执行工具': 'Running tool',
  '等待你': 'Waiting for you',
  '空闲': 'Idle',
  '提醒': 'Reminders',
  '纪念': 'Milestone',
  '注意': 'Warning',
  '紧急': 'Urgent',
  'DSH 已完成': 'DSH finished',
  'agent 已回复完，等你回应': 'The agent finished its turn and is waiting for you',
  'DSH 有问题问你': 'DSH has a question for you',
  '点击回到 DSH 回答': 'Click to answer in DSH',
  'DSH 需要你的审批': 'DSH needs your approval',
  '有操作需要你确认': 'An action needs your confirmation',
  '会话': 'Session',
  '点击进入这个会话': 'Click to open this session',
  'DSH 活跃': 'DSH active',
  'DSH：空闲': 'DSH: idle',
  '关闭': 'Close',
  '暂无进行中的对话': 'No conversations running',
  '🔔 DSH 会话提醒': '🔔 DSH session alerts',
  '{count} 个活跃会话': '{count} active session(s)',
  '无活跃会话': 'No active sessions',
  '连接 host 失败：{error}': 'Failed to reach host: {error}',
  '💬 什么时候提醒你（只在切出 DSH 时弹）': '💬 When to alert you (only while DSH is in background)',
  '完成一轮': 'Round finished',
  '提问': 'Question',
  '审批': 'Approval',
  '🔊 提醒音': '🔊 Alert sound',
  '响铃': 'Sound',
  '出声': 'On',
  '音量': 'Volume',
  '音色': 'Timbre',
  '🔈 试听': '🔈 Preview',
  '试听': 'Preview',
  '📂 打开文件夹': '📂 Open folder',
  '打开文件夹': 'Open folder',
  '音源 {sourceLabel}': 'Source: {sourceLabel}',
  '🖥 系统通知': '🖥 System notifications',
  '权限': 'Permission',
  '已授权': 'Granted',
  '已被拒绝（需在浏览器/系统设置里放开）': 'Blocked (allow it in browser or system settings)',
  '当前环境不支持': 'Not supported in this environment',
  '未授权': 'Not granted',
  '开启系统通知': 'Enable notifications',
  '🫧 活动悬浮球': '🫧 Activity ball',
  '悬浮球': 'Activity ball',
  '显示': 'Show',
  '边缘吸附': 'Snap to edge',
  '📋 最近': '📋 Recent',
  '最近提醒': 'Latest alert',
  '还没有提醒过': 'No alerts yet',
  '活跃会话': 'Active sessions',
  // 设置项提示（title 属性）
  '关闭面板（Esc 也可以）': 'Close panel (Esc)',
  'agent 完成一轮回复时提醒': 'Alert when an agent finishes a turn',
  'agent 用 ask_user_question 提问时提醒': 'Alert when an agent asks you a question',
  '有审批请求（approve/deny）时提醒': 'Alert on approval requests (approve/deny)',
  '关掉后只有系统通知，没有页面内音效': 'Off: system notification only, no in-page sound',
  '会话提醒音量': 'Session alert volume',
  '用哪种音色': 'Which timbre',
  '试听提醒音': 'Preview the alert sound',
  '在文件管理器里打开音效文件所在目录': 'Reveal the sound folder in your file manager',
  '自定义音效：$DSH_HOME/session-attention/session.mp3（旧位置 todo-reminder/session.mp3 仍有效）':
    'Custom sound: $DSH_HOME/session-attention/session.mp3 (the old todo-reminder/session.mp3 still works)',
  '显示 DSH 活跃会话的悬浮球；关闭后页面上不再出现': 'Show the floating ball for active DSH sessions',
  '拖动松手后自动吸附到最近的左右边缘': 'Snap to the nearest side after dragging',
  // 音效来源
  '未解锁（在页面里点一下即可）': 'Locked (click anywhere in the page)',
  '自定义音效文件': 'Custom sound file',
  '内置合成音': 'Built-in tone',
}

/** 需要登记英文的语言 id。 */
/**
 * 中文词典：key 即原文（自映射）。必须显式登记 —— 外壳查找顺序是
 * 「当前语言 → fallback 链 → 默认语言 → key」，默认语言排在 key 之前；
 * 只登记英文时，中文主界面也会先命中默认语言（en-US）而整体变英文。
 */
const ZH: Record<string, string> = Object.fromEntries(Object.keys(EN).map((key) => [key, key]))

/** 需要登记英文的语言 id（主界面语言可能是 en / en-US / en-GB）。 */
const EN_LOCALES = ['en', 'en-US', 'en-GB']

/** 需要登记中文的语言 id。 */
const ZH_LOCALES = ['zh', 'zh-CN', 'zh-TW', 'zh-HK', 'zh-Hant']

type Translate = (key: string) => string

/** 外壳 locale 服务的最小接口。 */
export interface LocaleFace {
  register(ns: string, locale: string, dict: Record<string, string>): unknown
  bind(ns: string): Translate
  getLocale?(): { active?: string }
  subscribe?(listener: () => void): () => void
}

let revision = 0
let host: LocaleFace | undefined
let bound: Translate | undefined
let englishFallback = false
const listeners = new Set<() => void>()

function emit(): void {
  revision += 1
  for (const listener of listeners) listener()
}

function browserPrefersEnglish(): boolean {
  const language = typeof navigator === 'undefined' ? 'zh' : navigator.language || 'zh'
  return !/^zh/i.test(language)
}

/** 外壳当前语言；服务不提供快照时退回浏览器语言。 */
function activeLanguage(): string {
  try {
    const snapshot = host?.getLocale?.()
    if (snapshot !== undefined && typeof snapshot.active === 'string' && snapshot.active !== '') {
      return snapshot.active
    }
  } catch { }
  return typeof navigator === 'undefined' ? 'zh' : navigator.language || 'zh'
}

/** 接入外壳 locale 服务；`undefined` 表示服务不存在，退回浏览器语言。 */
export function attachLocale(face: LocaleFace | undefined): () => void {
  if (face !== undefined && typeof face.register === 'function' && typeof face.bind === 'function') {
    try {
      // 同一 (ns, locale) 只能登记一次：热重载时第二次会抛，但词典已在，吞掉继续 bind。
      host = face
      for (const locale of EN_LOCALES) {
        try { face.register.call(face, NS, locale, EN) } catch { }
      }
      for (const locale of ZH_LOCALES) {
        try { face.register.call(face, NS, locale, ZH) } catch { }
      }
      const fn = face.bind.call(face, NS)
      bound = (key: string): string => {
        try {
          const value = fn(key)
          return typeof value === 'string' && value !== '' ? value : key
        } catch {
          return key
        }
      }
      englishFallback = false
      let off: unknown
      if (typeof face.subscribe === 'function') off = face.subscribe.call(face, emit)
      emit()
      return () => {
        if (typeof off === 'function') (off as () => void)()
        host = undefined
        bound = undefined
        emit()
      }
    } catch (error) {
      console.warn('[dsh-session-attention] locale 服务接入失败，退回浏览器语言:', error)
    }
  }
  host = undefined
  bound = undefined
  englishFallback = browserPrefersEnglish()
  emit()
  return () => {
    englishFallback = false
    emit()
  }
}

/** 取词：直接按外壳当前语言二选一，不依赖词典链。 */
export function t(key: string): string {
  // 词典链末端永远回落到 en（外壳 fallbackChain 会追加 FALLBACK_LOCALE），
  // 一旦当前语言缺该键就会突然冒出英文；所以中文界面直接用 key 原文。
  if (host !== undefined && typeof host.getLocale === 'function') {
    return /^zh/i.test(activeLanguage()) ? key : EN[key] ?? key
  }
  if (bound !== undefined) return bound(key)
  if (englishFallback) return EN[key] ?? key
  return key
}

/** 带占位符的取词。 */
export function tp(key: string, params: Record<string, string | number>): string {
  let text = t(key)
  for (const [name, value] of Object.entries(params)) text = text.split(`{${name}}`).join(String(value))
  return text
}

function subscribeLocale(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const getRevision = (): number => revision

/** 组件用取词钩子：订阅 locale 快照，切语言时原地刷新。 */
export function useT(): Translate {
  useSyncExternalStore(subscribeLocale, getRevision, getRevision)
  return t
}
