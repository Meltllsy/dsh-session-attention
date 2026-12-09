# dsh-session-attention

**agent 干完活，第一时间叫你。** 一轮回复跑完、agent 向你提问、或弹出审批请求时，**在你看不见页面的时候**提醒你（系统通知 + 提醒音）；页面左侧贴边还有一个活跃会话悬浮球，随时知道 DSH 在忙什么。

![npm](https://img.shields.io/npm/v/dsh-session-attention)
![license](https://img.shields.io/npm/l/dsh-session-attention)
![dsh](https://img.shields.io/badge/dsh-%3E%3D0.2.0--rc.2-blue)
![compat](https://github.com/Meltllsy/dsh-session-attention/actions/workflows/compat.yml/badge.svg)

## 安装

```bash
dsh plugin --profile desktop add dsh-session-attention
```

`web` 版把 `desktop` 换成 `web` 即可；两个 profile 装的是同一份插件、同一份设置。

## 能做什么

- **三类提醒，各自开关**：agent 完成一轮（`turn/end` + `completed`）、用 `ask_user_question` 提问、审批请求（`approval/asked`）。**标签页在后台或被切走时**发系统原生通知 + 提醒音，点通知跳回那个会话。
- **只看页面时不打扰**：标签页可见时它**不弹任何东西**——这既是设计（"你正看着，摘要就在眼前"），也是限制（见下）。
- **提醒音**：音量、音色可调、可试听；自定义音效放文件即可，没有就用内置合成音。
- **活动悬浮球**：**默认左侧贴边**（可拖到任意边）的可折叠球，展开列出当前活跃会话（思考中 / 执行工具 / 等待你），按最近更新排序、最多 5 个，有活动时发光脉动；点开跳回对应会话。
- **侧边栏「提醒」入口**：三类提醒的开关、音量音色试听、系统通知授权状态、悬浮球设置。

## 限制（先说清楚）

1. **页面可见时什么都不发生。** 不是"安静地更新一下"——`AttentionLayer` 只在 `document.visibilityState === 'hidden'` 时才调提醒，可见时连声音都没有。想看"刚才有没有跑完"，看会话列表或悬浮球。
2. **系统通知被拒时同样什么都不发生。** 通知权限不是 granted 时直接返回，没有页面内兜底（本插件没有页面内 toast，早期文档说的那个东西在 0.3.0 重构时删掉了）。
3. **要有界面在跑。** 事件在 host 侧判定，但送达必须有一个 DSH 界面连着；界面全关期间的提醒**不补弹**——这是它和 [dsh-todo-reminder](https://github.com/Meltllsy/dsh-todo-reminder) 最大的区别：待办是"将来要发生的事"，能攒着补；会话提醒是"刚刚发生的事"，过时就没意义。
4. **多窗口会重复响。** 每个隐藏的窗口各自判定、各自发通知；通知靠同 tag 去重，但**声音不会**，两个后台窗口就会响两次。
5. **系统勿扰 / 专注模式会吞掉通知**，插件无法绕过。
6. **座位由外壳提供。** 入口、面板页、悬浮球注册在外壳座位（`sidebar.panellist` / `main` / `shell.overlay`）上；外壳不声明某个座位时，对应部分不渲染。
7. **只认 DSH 自己的事件。** 第三方 agent 框架、外部进程的状态它看不到。

## 设置与数据

| 项 | 位置 |
|---|---|
| 设置文件 | `$DSH_HOME/session-attention/settings.json`（原子写；损坏时先备份再按默认值起步） |
| 自定义提醒音 | `$DSH_HOME/session-attention/session.{mp3,wav,ogg,m4a}` |
| 旧位置（仍然有效） | `$DSH_HOME/todo-reminder/session.*` |
| HTTP 接口 | `GET /api/attention/state`、`POST /api/attention/set-settings`、`GET /api/attention/events`（SSE）、`GET /api/attention/sound`、`POST /api/attention/open-dir` |

写接口和 `open-dir` 走同源栅栏（只接受回环 Host，或在 `connection.trustedHosts` 里；`sec-fetch-site` 不能是 `cross-site`）。

**一次性迁移**：首次运行时若设置文件不存在，会从旧插件 `$DSH_HOME/todo-reminder/todos.json` 的 `settings.attention` / `settings.ball` 读一次当种子并立即落盘；旧文件不删。

## 音效怎么走

自定义音效文件优先（页面点过任意位置后音频解锁）→ 内置合成音兜底（四套音色）→ 音频未解锁时由系统通知自己出声。
解锁靠 document 上的手势监听自动完成（点 DSH 里任何地方即可）。

## 配套插件

| 插件 | 管什么 |
|---|---|
| **dsh-session-attention**（本仓库） | agent 的事：跑完一轮 / 向你提问 / 要审批时提醒，外加活跃会话悬浮球 |
| [dsh-todo-reminder](https://github.com/Meltllsy/dsh-todo-reminder) | 你自己的事：全局待办、到期提醒、右侧待办条、交给 agent 去做 |

两者数据、设置、音效文件、HTTP 接口全部独立，可单独安装、单独卸载。

## 兼容性

```bash
npm run check:compat                         # 检查本机已装的 DSH
node scripts/check-compat.mjs --from <dir>   # 检查指定目录（CI 用）
```

| 项目 | 0.2.0-rc.2 | 0.2.1-alpha.2 | 0.2.2+ |
|---|---|---|---|
| 三类提醒 / 系统通知 | ✅ | ✅ | ✅ |
| 悬浮球 / 面板入口 | ✅ | ✅ | ✅ |
| 15 个内部依赖点自检 | 15/15 | 15/15 | 15/15 |

`check:compat` 只核**字符串契约**（服务名 / 事件名 / 类名 / 座位名 / 路由前缀），输出 `n/15 通过，k 跳过，m 失败`；跳过表示扫描范围内没看到对应包，**不等于通过**。

## 开发

```bash
npm install
npm run build        # host 半：tsc → lib/
npm run build:client # client 半：tsdown → lib/client.js
npm run typecheck
npm run check:compat
```

host 半只依赖 `node:` 内置模块（零运行时依赖）；client 半由 tsdown 打成 ModuleLoader 客户端包，React 交给宿主运行时。

## License

Apache-2.0
