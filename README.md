# dsh-session-attention

**agent 干完活，第一时间叫你。** 一轮回复跑完、agent 向你提问、或弹出审批请求时提醒你；页面右下还有一个活跃会话悬浮球，随时知道 DSH 在忙什么。

![npm](https://img.shields.io/npm/v/dsh-session-attention)
![license](https://img.shields.io/npm/l/dsh-session-attention)
![dsh](https://img.shields.io/badge/dsh-%3E%3D0.2.0--rc.2-blue)
![compat](https://github.com/Meltllsy/dsh-session-attention/actions/workflows/compat.yml/badge.svg)

![提醒面板](docs/panel.png)

![操作演示](docs/demo.gif)

## 安装

```bash
dsh plugin --profile desktop add dsh-session-attention
```

`web` 版把 `desktop` 换成 `web` 即可；两个 profile 装的是同一份插件、同一份设置。

## 能做什么

- **三类提醒，各自开关**：agent 完成一轮（`turn/end` + `completed`）、用 `ask_user_question` 提问、审批请求（`approval/asked`）。页面内给你富 toast；标签页在后台时自动转成**系统原生通知**，点通知跳回那个会话。
- **只在切走时打扰**：你正看着页面时不弹系统通知，不打断阅读。
- **提醒音**：音量、音色可调、可试听；自定义音效放文件即可，没有就用内置合成音。
- **活动悬浮球**：右下角可拖动，列出当前活跃会话（思考中 / 执行工具 / 等待你），按最近更新排序、最多 5 个，有活动时发光脉动；点开跳回对应会话。另有画中画悬浮窗。
- **侧边栏「提醒」入口**：三类提醒的开关、音量音色试听、系统通知授权状态、悬浮球设置。

## 限制（先说清楚）

1. **要有界面在跑。** 提醒由 host 进程判定（订阅 `turn/end` / `approval/asked` 等事件），但送达必须有一个 DSH 界面连着。界面完全关掉期间的提醒**不会补弹**——这是它和 [dsh-todo-reminder](https://github.com/Meltllsy/dsh-todo-reminder) 最大的区别：待办是「将来要发生的事」，能攒着补；会话提醒是「刚刚发生的事」，过时就没意义了。
2. **页面全关时没有页面内音效。** 那时只有系统通知，且只能用系统默认提示音（浏览器 API 不允许给通知指定自定义音）。
3. **系统通知需要授权。** 首次使用要在系统/浏览器里允许 DSH 发通知，否则只剩页面内 toast。
4. **座位由外壳提供。** 侧边栏入口、面板页、悬浮球都注册在外壳的官方座位（`sidebar.panellist` / `main` / `shell.overlay`）上；DSH 外壳如果不再声明某个座位，对应部分就不渲染（不报错、不拖垮启动）。
5. **只认 DSH 自己的事件。** 第三方 agent 框架、外部进程的状态它看不到。

## 设置与数据

| 项 | 位置 |
|---|---|
| 设置文件 | `$DSH_HOME/session-attention/settings.json`（原子写） |
| 自定义提醒音 | `$DSH_HOME/session-attention/session.{mp3,wav,ogg,m4a}` |
| 旧位置（仍然有效） | `$DSH_HOME/todo-reminder/session.*` |
| HTTP 接口 | `GET /api/attention/state`、`POST /api/attention/set-settings`、`GET /api/attention/events`（SSE）、`GET /api/attention/sound` |

**一次性迁移**：首次运行时若本模块的设置文件不存在，会从旧插件 `$DSH_HOME/todo-reminder/todos.json` 的 `settings.attention` / `settings.ball` 读一次当种子并立即落盘；旧文件不删，回滚安全。

## 音效怎么走

1. **自定义音效文件优先**：页面点过任意位置后音频解锁，探测 `/api/attention/sound`，命中则解码为 AudioBuffer 使用。
2. **内置合成音兜底**：没有文件 / 解码失败时用 WebAudio 现场合成（info / success / warning / danger 四套音色）。
3. **系统通知兜底**：音频尚未解锁时，由系统通知自己出声（`silent: false`）。

音频解锁靠 document 上的手势监听自动完成（点 DSH 里任何地方即可），不需要专门操作。

## 配套插件

| 插件 | 管什么 |
|---|---|
| **dsh-session-attention**（本仓库） | agent 的事：跑完一轮 / 向你提问 / 要审批时提醒，外加活跃会话悬浮球 |
| [dsh-todo-reminder](https://github.com/Meltllsy/dsh-todo-reminder) | 你自己的事：全局待办、到期提醒、右侧待办条 |

两者数据、设置、音效文件、HTTP 接口全部独立，可单独安装、单独卸载；一起装是「你自己的事 + agent 的事」都有人提醒。

## 兼容性

插件依赖 DSH 的一些**内部点**（服务名、事件名、座位名、客户端包格式），DSH 演进快，这些点会变。仓库自带自检脚本：

```bash
npm run check:compat                         # 检查本机已装的 DSH
node scripts/check-compat.mjs --from <dir>   # 检查指定目录（CI 用）
```

| DSH 版本 | 结果 |
|---|---|
| `0.2.0-rc.2` | ✅ 15/15 |
| `0.2.1-alpha.2` | ✅ 15/15 |

15 个依赖点覆盖：客户端加载器 `__ModuleLoader__` 与 `/plugins` 资源路由、`uiWorkspace.openSession`、会话列表 `byId` 快照、host 的 `webServer` / `systemPrompt`、DOM 类名 `sessionRow` / `newSession` / `centerCol`、事件 `session/event` / `turn/end` / `approval/asked` / `tool/call`、工具 `ask_user_question`。断哪条、坏哪个功能，脚本输出里逐条写着。

GitHub Actions 每周跑一次（含 alpha），不通过自动开 issue。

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
