/**
 * 客户端样式：一段 CSS 字符串（apply 时注入 <style>），配色走 dsh 的
 * --dsw-alias-* token，自动适配明暗主题与皮肤。类名统一 todo- 前缀、只挂在外壳座位内，不污染 shell。
 * @module dsh-session-attention/client/styles
 */

import type { ReminderStyle } from '../types.ts'

export const STYLE_META: Record<ReminderStyle, { label: string; icon: string }> = {
  info: { label: '提醒', icon: 'ℹ️' },
  success: { label: '纪念', icon: '✅' },
  warning: { label: '注意', icon: '⚠️' },
  danger: { label: '紧急', icon: '🚨' },
}

export const ATTENTION_CSS = `
/* --- 官方 main 座位里的页面外层（外壳只在选中本面板时挂载它） ----------- */
.todo-panel-page { display: flex; flex-direction: column; height: 100%; max-height: 100%; min-height: 0; overflow: hidden; box-sizing: border-box; }

.todo-panel-page > .todo-panel { flex: 1 1 auto; min-height: 0; }

/* --- 面板主体 ------------------------------------------------------------ */
.todo-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-width: 0;
  min-height: 0;
  padding: 14px 16px 16px;
  gap: 12px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-family: var(--dsw-font-family);
}

.todo-header { display: flex; align-items: center; gap: 10px; flex: none; }

.todo-title { margin: 0; font-size: 16px; font-weight: 700; color: var(--dsw-alias-label-primary); white-space: nowrap; }

.todo-count { flex: none; font-size: 12px; color: var(--dsw-alias-label-tertiary); background: var(--dsw-alias-interactive-bg-hover); border-radius: 999px; padding: 1px 8px; }

.todo-select { padding: 7px 8px; font-size: 12.5px; color: var(--dsw-alias-label-primary); background: var(--dsw-specific-input-major); border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; outline: none; }

.todo-select:focus { border-color: var(--dsw-alias-state-business-primary); }

.todo-check { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; color: var(--dsw-alias-label-primary); cursor: pointer; user-select: none; }

.todo-check input { accent-color: var(--dsw-alias-state-business-primary); margin: 0; }

/* --- 设置行（响铃 / 稍后提醒分钟数） ------------------------------------ */
.todo-settings { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; flex: none; padding: 8px 10px; background: var(--dsw-alias-bg-layer-2); border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; }

.todo-settings-label { font-size: 12px; font-weight: 700; color: var(--dsw-alias-label-tertiary); }

.todo-settings-hint { font-size: 12px; color: var(--dsw-alias-label-tertiary); }

.todo-empty { padding: 24px 8px; text-align: center; font-size: 12px; color: var(--dsw-alias-label-tertiary); }

.todo-settings-group {
  padding: 10px 2px 0;
  font-size: 12px;
  font-weight: 700;
  color: var(--dsw-alias-label-secondary);
}

.todo-range { flex: none; width: 96px; accent-color: var(--dsw-alias-state-business-primary); cursor: pointer; }

.todo-btn {
  display: inline-flex; align-items: center; justify-content: center;
  height: 26px; padding: 0 10px;
  background: transparent; border: none; border-radius: 6px;
  color: var(--dsw-alias-label-secondary); cursor: pointer; font-size: 12px; white-space: nowrap;
}

.todo-btn:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }

.todo-btn.primary { color: #fff; background: var(--dsw-alias-button-info-fill); padding: 0 12px; font-weight: 600; }

.todo-btn.primary:hover { background: var(--dsw-alias-button-info-hover); }

.todo-btn.danger:hover { color: var(--dsw-alias-state-error-primary); background: var(--dsw-alias-state-error-secondary); }

.todo-btn[disabled] { opacity: .5; cursor: default; }

/* --- DSH 会话活动悬浮球（独立模块，不含待办内容） ------------------------ */
.todo-ball {
  position: fixed;
  z-index: 1340;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--dsw-alias-bg-base);
  border: 1px solid var(--dsw-alias-border-l2);
  box-shadow: var(--dsw-shadow-lv2);
  cursor: grab;
  user-select: none;
  color: var(--dsw-alias-label-primary);
  font-family: var(--dsw-font-family);
  touch-action: none;
  --ball-accent: var(--dsw-alias-label-tertiary);
}

.todo-ball:active { cursor: grabbing; }

.todo-ball-icon { font-size: 18px; line-height: 1; pointer-events: none; }

.todo-ball-badge {
  position: absolute;
  top: -4px; right: -4px;
  min-width: 16px; height: 16px;
  padding: 0 4px;
  border-radius: 999px;
  background: var(--dsw-alias-state-business-primary);
  color: #fff;
  font-size: 10px;
  line-height: 16px;
  text-align: center;
  font-weight: 700;
  pointer-events: none;
}

.todo-ball[data-phase='thinking'] { --ball-accent: var(--dsw-alias-state-business-primary); }

.todo-ball[data-phase='tool'] { --ball-accent: var(--dsw-alias-state-warn-primary); }

.todo-ball[data-phase='done'] { --ball-accent: var(--dsw-alias-state-success-primary); }

.todo-ball[data-active] {
  border-color: var(--ball-accent);
  animation: todo-ball-glow 1.6s ease-in-out infinite;
}

@keyframes todo-ball-glow {
  0%, 100% { box-shadow: var(--dsw-shadow-lv2); }
  50% { box-shadow: 0 0 0 4px var(--ball-accent); }
}

.todo-ball-panel {
  position: fixed;
  z-index: 1340;
  width: 300px;
  max-height: 380px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  background: var(--dsw-alias-bg-base);
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 12px;
  box-shadow: var(--dsw-shadow-lv3);
  color: var(--dsw-alias-label-primary);
  font-family: var(--dsw-font-family);
  overflow-y: auto;
  /* 这是个控件面板而非文档：默认箭头指针，避免鼠标移到文字上变成输入光标。 */
  cursor: default;
  user-select: none;
}

.todo-ball-panel-head { display: flex; align-items: center; gap: 8px; }

.todo-ball-panel-title { margin: 0; font-size: 14px; font-weight: 700; flex: 1; }

.todo-ball-row { display: flex; align-items: center; gap: 6px; padding: 6px 0; border-bottom: 1px solid var(--dsw-alias-border-l1); }

.todo-ball-row:last-child { border-bottom: none; }

.todo-ball-row-icon { flex: none; font-size: 13px; }

.todo-ball-row-title { flex: 1; min-width: 0; font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.todo-ball-row-state { flex: none; font-size: 11px; color: var(--dsw-alias-label-tertiary); max-width: 40%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.todo-ball-row[data-navigable] {
  margin: 0 -6px;
  padding: 6px;
  border-radius: 7px;
  cursor: pointer;
}

.todo-ball-row[data-navigable]:hover { background: var(--dsw-alias-fill-secondary); }

.todo-ball-row[data-navigable]:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary); outline-offset: -2px; }

.todo-ball-row-go { flex: none; font-size: 14px; color: var(--dsw-alias-label-tertiary); }

.todo-ball-empty { padding: 16px 4px; text-align: center; font-size: 12px; color: var(--dsw-alias-label-tertiary); }

@media (prefers-reduced-motion: reduce){
  .todo-ball[data-active] { animation: none; }
}
`

/** 注入样式（幂等）。 */
export function injectStyles(): void {
  // 旧节点必须换掉：早期写成「已存在就 return」，升级后新 CSS 永远注入不进去，
  // 入口便退回浏览器默认 button 样式（侧边栏灰底方块就是这个原因）。
  document.querySelectorAll('style[data-dsh-att-css]').forEach((el) => el.remove())
  const style = document.createElement('style')
  style.dataset.dshAttCss = ''
  style.textContent = ATTENTION_CSS
  document.head.appendChild(style)
}
