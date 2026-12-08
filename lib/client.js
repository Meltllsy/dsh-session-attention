window.__ModuleLoader__.load({
	id: "dsh-session-attention",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_jsx_runtime = require("react/jsx-runtime");
		//#region src/client/i18n.ts
		/**
		* 客户端文案层：跟随 DSH 主界面语言（外壳 `locale` 服务），不猜操作系统语言。
		*
		* key 直接用界面上的中文原文 —— locale 的查找顺序是「当前语言 → fallback 链 →
		* common → 最后显示 key 本身」，所以没登记的条目自动回落中文，英文只维护一份差异词典。
		* 服务不存在（老版本 DSH）时按浏览器语言决定是否用英文词典。
		* @module dsh-session-attention/client/i18n
		*/
		/** locale 注册表里的命名空间。 */
		const NS = "dsh-session-attention";
		/** 英文词典：key = 中文原文。 */
		const EN = {
			"思考中": "Thinking",
			"执行中": "Running",
			"执行工具": "Running tool",
			"等待你": "Waiting for you",
			"空闲": "Idle",
			"提醒": "Reminders",
			"纪念": "Milestone",
			"注意": "Warning",
			"紧急": "Urgent",
			"DSH 已完成": "DSH finished",
			"agent 已回复完，等你回应": "The agent finished its turn and is waiting for you",
			"DSH 有问题问你": "DSH has a question for you",
			"点击回到 DSH 回答": "Click to answer in DSH",
			"DSH 需要你的审批": "DSH needs your approval",
			"有操作需要你确认": "An action needs your confirmation",
			"会话": "Session",
			"点击进入这个会话": "Click to open this session",
			"DSH 活跃": "DSH active",
			"DSH：空闲": "DSH: idle",
			"关闭": "Close",
			"暂无进行中的对话": "No conversations running",
			"🔔 DSH 会话提醒": "🔔 DSH session alerts",
			"{count} 个活跃会话": "{count} active session(s)",
			"无活跃会话": "No active sessions",
			"连接 host 失败：{error}": "Failed to reach host: {error}",
			"💬 什么时候提醒你（只在切出 DSH 时弹）": "💬 When to alert you (only while DSH is in background)",
			"完成一轮": "Round finished",
			"提问": "Question",
			"审批": "Approval",
			"🔊 提醒音": "🔊 Alert sound",
			"响铃": "Sound",
			"出声": "On",
			"音量": "Volume",
			"音色": "Timbre",
			"🔈 试听": "🔈 Preview",
			"试听": "Preview",
			"📂 打开文件夹": "📂 Open folder",
			"打开文件夹": "Open folder",
			"音源 {sourceLabel}": "Source: {sourceLabel}",
			"🖥 系统通知": "🖥 System notifications",
			"权限": "Permission",
			"已授权": "Granted",
			"已被拒绝（需在浏览器/系统设置里放开）": "Blocked (allow it in browser or system settings)",
			"当前环境不支持": "Not supported in this environment",
			"未授权": "Not granted",
			"开启系统通知": "Enable notifications",
			"🫧 活动悬浮球": "🫧 Activity ball",
			"悬浮球": "Activity ball",
			"显示": "Show",
			"边缘吸附": "Snap to edge",
			"📋 最近": "📋 Recent",
			"最近提醒": "Latest alert",
			"还没有提醒过": "No alerts yet",
			"活跃会话": "Active sessions",
			"关闭面板（Esc 也可以）": "Close panel (Esc)",
			"agent 完成一轮回复时提醒": "Alert when an agent finishes a turn",
			"agent 用 ask_user_question 提问时提醒": "Alert when an agent asks you a question",
			"有审批请求（approve/deny）时提醒": "Alert on approval requests (approve/deny)",
			"关掉后只有系统通知，没有页面内音效": "Off: system notification only, no in-page sound",
			"会话提醒音量": "Session alert volume",
			"用哪种音色": "Which timbre",
			"试听提醒音": "Preview the alert sound",
			"在文件管理器里打开音效文件所在目录": "Reveal the sound folder in your file manager",
			"自定义音效：$DSH_HOME/session-attention/session.mp3（旧位置 todo-reminder/session.mp3 仍有效）": "Custom sound: $DSH_HOME/session-attention/session.mp3 (the old todo-reminder/session.mp3 still works)",
			"显示 DSH 活跃会话的悬浮球；关闭后页面上不再出现": "Show the floating ball for active DSH sessions",
			"拖动松手后自动吸附到最近的左右边缘": "Snap to the nearest side after dragging",
			"未解锁（在页面里点一下即可）": "Locked (click anywhere in the page)",
			"自定义音效文件": "Custom sound file",
			"内置合成音": "Built-in tone"
		};
		/** 需要登记英文的语言 id。 */
		/**
		* 中文词典：key 即原文（自映射）。必须显式登记 —— 外壳查找顺序是
		* 「当前语言 → fallback 链 → 默认语言 → key」，默认语言排在 key 之前；
		* 只登记英文时，中文主界面也会先命中默认语言（en-US）而整体变英文。
		*/
		const ZH = Object.fromEntries(Object.keys(EN).map((key) => [key, key]));
		/** 需要登记英文的语言 id（主界面语言可能是 en / en-US / en-GB）。 */
		const EN_LOCALES = [
			"en",
			"en-US",
			"en-GB"
		];
		/** 需要登记中文的语言 id。 */
		const ZH_LOCALES = [
			"zh",
			"zh-CN",
			"zh-TW",
			"zh-HK",
			"zh-Hant"
		];
		let revision = 0;
		let host;
		let bound;
		let englishFallback = false;
		const listeners = /* @__PURE__ */ new Set();
		function emit() {
			revision += 1;
			for (const listener of listeners) listener();
		}
		function browserPrefersEnglish() {
			const language = typeof navigator === "undefined" ? "zh" : navigator.language || "zh";
			return !/^zh/i.test(language);
		}
		/** 外壳当前语言；服务不提供快照时退回浏览器语言。 */
		function activeLanguage() {
			try {
				const snapshot = host?.getLocale?.();
				if (snapshot !== void 0 && typeof snapshot.active === "string" && snapshot.active !== "") return snapshot.active;
			} catch {}
			return typeof navigator === "undefined" ? "zh" : navigator.language || "zh";
		}
		/** 接入外壳 locale 服务；`undefined` 表示服务不存在，退回浏览器语言。 */
		function attachLocale(face) {
			if (face !== void 0 && typeof face.register === "function" && typeof face.bind === "function") try {
				host = face;
				for (const locale of EN_LOCALES) try {
					face.register.call(face, NS, locale, EN);
				} catch {}
				for (const locale of ZH_LOCALES) try {
					face.register.call(face, NS, locale, ZH);
				} catch {}
				const fn = face.bind.call(face, NS);
				bound = (key) => {
					try {
						const value = fn(key);
						return typeof value === "string" && value !== "" ? value : key;
					} catch {
						return key;
					}
				};
				englishFallback = false;
				let off;
				if (typeof face.subscribe === "function") off = face.subscribe.call(face, emit);
				emit();
				return () => {
					if (typeof off === "function") off();
					host = void 0;
					bound = void 0;
					emit();
				};
			} catch (error) {
				console.warn("[dsh-session-attention] locale 服务接入失败，退回浏览器语言:", error);
			}
			host = void 0;
			bound = void 0;
			englishFallback = browserPrefersEnglish();
			emit();
			return () => {
				englishFallback = false;
				emit();
			};
		}
		/** 取词：直接按外壳当前语言二选一，不依赖词典链。 */
		function t(key) {
			if (host !== void 0 && typeof host.getLocale === "function") return /^zh/i.test(activeLanguage()) ? key : EN[key] ?? key;
			if (bound !== void 0) return bound(key);
			if (englishFallback) return EN[key] ?? key;
			return key;
		}
		/** 带占位符的取词。 */
		function tp(key, params) {
			let text = t(key);
			for (const [name, value] of Object.entries(params)) text = text.split(`{${name}}`).join(String(value));
			return text;
		}
		function subscribeLocale(listener) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		}
		const getRevision = () => revision;
		/** 组件用取词钩子：订阅 locale 快照，切语言时原地刷新。 */
		function useT() {
			(0, react.useSyncExternalStore)(subscribeLocale, getRevision, getRevision);
			return t;
		}
		//#endregion
		//#region src/client/api.ts
		async function attentionFetch(path, body) {
			const response = await fetch(path, body === void 0 ? {} : {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify(body)
			});
			if (!response.ok) throw new Error(`attention ${path} failed: ${response.status}`);
			return await response.json();
		}
		const attentionApi = {
			/** 在文件管理器里打开数据目录（自定义音效放这里）。 */
			openDir: () => attentionFetch("/api/attention/open-dir", {}),
			state: () => attentionFetch("/api/attention/state"),
			setSettings: (settings) => attentionFetch("/api/attention/set-settings", { settings })
		};
		//#endregion
		//#region src/client/attention-store.ts
		/**
		* 浏览器端 store：单一实例，持有 host 状态快照（设置）+ DSH 活跃会话列表 +
		* 最近一条提醒 + 面板开合。React 组件经 useSyncExternalStore 订阅。
		* @module dsh-session-attention/client/attention-store
		*/
		var AttentionStore = class {
			state = {
				data: null,
				error: null,
				activity: [],
				latest: null,
				panelOpen: false
			};
			listeners = /* @__PURE__ */ new Set();
			subscribe = (listener) => {
				this.listeners.add(listener);
				return () => {
					this.listeners.delete(listener);
				};
			};
			getSnapshot = () => this.state;
			set(patch) {
				this.state = {
					...this.state,
					...patch
				};
				for (const listener of this.listeners) listener();
			}
			/** host 状态（设置）推送。 */
			applyState(data) {
				this.set({
					data,
					error: null
				});
			}
			/** DSH 活跃会话列表推送。 */
			applyActivity(activity) {
				this.set({ activity });
			}
			/** 一条「需要你操作」提醒到达。 */
			applyAttention(latest) {
				this.set({ latest });
			}
			/** 拉取 host 状态（首次加载 / 回到前台兜底）。 */
			async refresh() {
				try {
					this.applyState(await attentionApi.state());
				} catch (error) {
					this.set({ error: error instanceof Error ? error.message : String(error) });
				}
			}
			/** 在文件管理器里打开数据目录（音效文件放这里）。失败静默。 */
			async openSoundDir() {
				try {
					await attentionApi.openDir();
				} catch {}
			}
			togglePanel() {
				this.set({ panelOpen: !this.state.panelOpen });
			}
			setPanel(open) {
				if (this.state.panelOpen !== open) this.set({ panelOpen: open });
			}
			async setAttention(patch) {
				await attentionApi.setSettings({ attention: patch });
				await this.refresh();
			}
			async setBall(patch) {
				await attentionApi.setSettings({ ball: patch });
				await this.refresh();
			}
		};
		/** 应用级单例（入口 / 面板 / 提醒层共用）。 */
		const attentionStore = new AttentionStore();
		//#endregion
		//#region src/client/session-nav.ts
		let opener = null;
		/**
		* 标题解析桥：host 推来的会话标题在 DSH 0.2 里已经拿不到（session/event 不再带
		* session/title），真正的标题源是**客户端的会话列表**（侧边栏显示的就是它）。
		* client 半在 apply 时把解析器登记进来，纯 React 组件经此取标题。
		*/
		let titleResolver = null;
		/** 登记标题解析器；返回注销 disposer。 */
		function setSessionTitleResolver(next) {
			titleResolver = next;
			return () => {
				if (titleResolver === next) titleResolver = null;
			};
		}
		/** 取某个会话的标题；解析器缺席或查不到时返回 undefined。 */
		function sessionTitleOf(sessionId) {
			if (titleResolver === null) return void 0;
			try {
				return titleResolver(sessionId);
			} catch {
				return;
			}
		}
		/**
		* 登记打开会话的实现。
		* @returns 注销该实现的 disposer（热重载 / 卸载时调用）。
		*/
		function setSessionOpener(next) {
			opener = next;
			return () => {
				if (opener === next) opener = null;
			};
		}
		/**
		* 当前是否具备跳转会话的能力。
		* 只反映「桥已登记」，不代表具体某个会话此刻一定能在侧边栏找到。
		*/
		function canOpenSession() {
			return opener !== null;
		}
		/** 会话行文本的归一化：折叠空白，便于跨渲染比对。 */
		function normalizeLabel(text) {
			return (text ?? "").replace(/\s+/g, " ").trim();
		}
		/**
		* 在侧边栏里找到目标会话行。
		*
		* 只认官方组件使用的 CSS-module 类名（`sessionRow` / `searchResultRow`），
		* 不依赖 hash 前缀，因此跨版本稳定；找不到返回 undefined。
		*/
		function findSessionRow(target) {
			const rows = Array.from(document.querySelectorAll("[class*=\"sessionRow\"], [class*=\"searchResultRow\"]"));
			if (rows.length === 0) return void 0;
			const wanted = normalizeLabel(target.title);
			if (wanted !== "") for (const row of rows) {
				const label = normalizeLabel(row.textContent);
				if (label === wanted || label.includes(wanted)) return row;
			}
			for (const row of rows) {
				const marker = row.getAttribute("data-session-id") ?? row.getAttribute("data-id");
				if (marker !== null && marker === target.sessionId) return row;
			}
		}
		/**
		* 跳到指定会话。
		*
		* 成功与否取决于该会话此刻是否能在侧边栏定位到（例如所属工作区被收起时无法定位）。
		* @returns 是否成功发起跳转
		*/
		function openSession(target) {
			const current = opener;
			if (current === null) return false;
			try {
				Promise.resolve(current(target)).catch(() => false);
				return true;
			} catch {
				return false;
			}
		}
		/** 供登记方使用的 DOM 定位能力（与 openSession 同源策略）。 */
		function resolveSessionRow(target) {
			return findSessionRow(target);
		}
		//#endregion
		//#region src/types.ts
		const REMINDER_STYLES = [
			"info",
			"success",
			"warning",
			"danger"
		];
		const DEFAULT_SETTINGS = {
			attention: {
				onTurnEnd: true,
				onQuestion: true,
				onApproval: true,
				sound: true,
				volume: .5,
				tone: "success"
			},
			ball: {
				enabled: true,
				snapToEdge: true
			}
		};
		//#endregion
		//#region src/client/ActivityBall.tsx
		/**
		* DSH 会话活动悬浮球：浮在页面上的可拖动小球，只展示 DSH 当前活跃会话
		* （思考中 / 执行工具 / 等待你，最多 5 个、按最近更新排序）；有活动时发光脉动。
		* 位置随窗口缩放自动夹回视口，松手可吸附边缘；Esc 或点击外部收起面板。
		*
		* 刻意**不提供画中画置顶小窗**：Chromium 的 Document PiP 窗口是操作系统级始终置顶，
		* 会干扰独占全屏游戏（LOL / 守望先锋等切全屏失败或被弹回窗口化）。球只活在 DSH 窗口内。
		* @module dsh-session-attention/client/ActivityBall
		*/
		const POS_KEY = "dsh.todoReminder.ballPos";
		const BALL_SIZE = 44;
		/** 与 styles.ts `.todo-ball-panel` 的 width / max-height 保持一致，否则贴边时会算错位置。 */
		const PANEL_WIDTH = 300;
		const PANEL_MAX_HEIGHT = 380;
		const EDGE = 8;
		const GAP = 12;
		const PHASE_META = {
			thinking: {
				icon: "💭",
				label: "思考中"
			},
			tool: {
				icon: "⚙️",
				label: "执行中"
			},
			done: {
				icon: "🔔",
				label: "等待你"
			}
		};
		const IDLE_META = {
			icon: "🌀",
			label: "空闲"
		};
		/** 汇总阶段：done > tool > thinking > idle。 */
		function summaryPhase(sessions) {
			if (sessions.length === 0) return "idle";
			if (sessions.some((s) => s.phase === "done")) return "done";
			if (sessions.some((s) => s.phase === "tool")) return "tool";
			return "thinking";
		}
		function sessionLabel(session) {
			const raw = session.sessionTitle !== void 0 && session.sessionTitle !== "" ? session.sessionTitle : sessionTitleOf(session.sessionId);
			if (raw !== void 0 && raw !== "") return raw.length > 18 ? `${raw.slice(0, 18)}…` : raw;
			return `${t("会话")} ${session.sessionId.slice(0, 8)}`;
		}
		function clamp(value, min, max) {
			return Math.min(Math.max(min, max), Math.max(min, value));
		}
		/** 把位置夹回当前视口内。 */
		function clampPos(pos) {
			return {
				x: clamp(pos.x, EDGE, window.innerWidth - BALL_SIZE - EDGE),
				y: clamp(pos.y, EDGE, window.innerHeight - BALL_SIZE - EDGE)
			};
		}
		function loadPos() {
			try {
				const raw = localStorage.getItem(POS_KEY);
				if (raw !== null) {
					const parsed = JSON.parse(raw);
					if (typeof parsed.x === "number" && typeof parsed.y === "number") return clampPos({
						x: parsed.x,
						y: parsed.y
					});
				}
			} catch {}
			return {
				x: EDGE,
				y: window.innerHeight - 160
			};
		}
		function savePos(pos) {
			try {
				localStorage.setItem(POS_KEY, JSON.stringify(pos));
			} catch {}
		}
		function ActivityBall() {
			useT();
			const { activity, data } = (0, react.useSyncExternalStore)(attentionStore.subscribe, attentionStore.getSnapshot);
			const [expanded, setExpanded] = (0, react.useState)(false);
			const [pos, setPos] = (0, react.useState)(loadPos);
			const posRef = (0, react.useRef)(pos);
			const drag = (0, react.useRef)(null);
			const ballRef = (0, react.useRef)(null);
			const panelRef = (0, react.useRef)(null);
			const ball = data?.settings.ball ?? DEFAULT_SETTINGS.ball;
			const phase = summaryPhase(activity);
			const meta = phase === "idle" ? IDLE_META : PHASE_META[phase];
			const count = activity.length;
			const updatePos = (0, react.useCallback)((next) => {
				posRef.current = next;
				setPos(next);
			}, []);
			(0, react.useEffect)(() => {
				const onResize = () => {
					const next = clampPos(posRef.current);
					if (next.x !== posRef.current.x || next.y !== posRef.current.y) {
						updatePos(next);
						savePos(next);
					} else setPos({ ...posRef.current });
				};
				window.addEventListener("resize", onResize);
				return () => {
					window.removeEventListener("resize", onResize);
				};
			}, [updatePos]);
			(0, react.useEffect)(() => {
				if (!expanded) return;
				const onKeyDown = (event) => {
					if (event.key === "Escape") setExpanded(false);
				};
				const onPointerDown = (event) => {
					const target = event.target;
					if (target === null) return;
					if (ballRef.current?.contains(target) === true) return;
					if (panelRef.current?.contains(target) === true) return;
					setExpanded(false);
				};
				document.addEventListener("keydown", onKeyDown);
				document.addEventListener("pointerdown", onPointerDown, true);
				return () => {
					document.removeEventListener("keydown", onKeyDown);
					document.removeEventListener("pointerdown", onPointerDown, true);
				};
			}, [expanded]);
			const endDrag = (event) => {
				const state = drag.current;
				drag.current = null;
				try {
					event.currentTarget.releasePointerCapture(event.pointerId);
				} catch {}
				return state !== null && state.moved;
			};
			const onPointerDown = (event) => {
				drag.current = {
					startX: event.clientX,
					startY: event.clientY,
					moved: false
				};
				event.currentTarget.setPointerCapture(event.pointerId);
			};
			const onPointerMove = (event) => {
				if (drag.current === null) return;
				const dx = event.clientX - drag.current.startX;
				const dy = event.clientY - drag.current.startY;
				if (Math.abs(dx) + Math.abs(dy) > 4) drag.current.moved = true;
				if (drag.current.moved) {
					updatePos({
						x: posRef.current.x + dx,
						y: posRef.current.y + dy
					});
					drag.current.startX = event.clientX;
					drag.current.startY = event.clientY;
				}
			};
			const onPointerUp = (event) => {
				if (!endDrag(event)) {
					setExpanded((value) => !value);
					return;
				}
				let next = clampPos(posRef.current);
				if (ball.snapToEdge) {
					const toLeft = next.x + BALL_SIZE / 2 < window.innerWidth / 2;
					next = {
						...next,
						x: toLeft ? EDGE : window.innerWidth - BALL_SIZE - EDGE
					};
				}
				updatePos(next);
				savePos(next);
			};
			const onPointerCancel = (event) => {
				endDrag(event);
				const next = clampPos(posRef.current);
				updatePos(next);
				savePos(next);
			};
			const panelStyle = {
				left: pos.x - PANEL_WIDTH - GAP >= EDGE ? pos.x - PANEL_WIDTH - GAP : clamp(pos.x + BALL_SIZE + GAP, EDGE, window.innerWidth - PANEL_WIDTH - EDGE),
				top: clamp(pos.y, EDGE, window.innerHeight - PANEL_MAX_HEIGHT - EDGE),
				maxHeight: Math.min(PANEL_MAX_HEIGHT, window.innerHeight - 16)
			};
			/**
			* 点一条会话就跳进去；桥缺席时降级为纯展示。
			* 标题一并传下去：0.1.6 的跳转是在侧边栏按标题定位该会话行再委托点击。
			*/
			const goToSession = (session) => {
				if (openSession({
					sessionId: session.sessionId,
					title: session.sessionTitle
				})) setExpanded(false);
			};
			const renderSession = (session) => {
				const sessionMeta = PHASE_META[session.phase];
				const navigable = canOpenSession();
				const task = session.phase === "tool" && session.tool !== void 0 ? session.tool : t(sessionMeta.label);
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "todo-ball-row",
					"data-navigable": navigable ? "true" : void 0,
					role: navigable ? "button" : void 0,
					tabIndex: navigable ? 0 : void 0,
					title: navigable ? `${sessionLabel(session)} · ${task}\n${t("点击进入这个会话")}` : `${sessionLabel(session)} · ${task}`,
					onClick: navigable ? () => goToSession(session) : void 0,
					onKeyDown: navigable ? (event) => {
						if (event.key === "Enter" || event.key === " ") {
							event.preventDefault();
							goToSession(session);
						}
					} : void 0,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "todo-ball-row-icon",
							children: sessionMeta.icon
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "todo-ball-row-title",
							children: sessionLabel(session)
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "todo-ball-row-state",
							children: task
						}),
						navigable ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "todo-ball-row-go",
							"aria-hidden": "true",
							children: "›"
						}) : null
					]
				}, session.sessionId);
			};
			const tooltip = count > 0 ? `DSH：${activity.map((s) => `${t(PHASE_META[s.phase].label)}·${sessionLabel(s)}`).join("；")}` : t("DSH：空闲");
			if (!ball.enabled) return null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				ref: ballRef,
				className: "todo-ball",
				role: "button",
				tabIndex: 0,
				"aria-label": tooltip,
				"aria-expanded": expanded,
				"data-phase": phase,
				"data-active": phase === "idle" ? void 0 : "true",
				style: {
					left: pos.x,
					top: pos.y
				},
				onPointerDown,
				onPointerMove,
				onPointerUp,
				onPointerCancel,
				onKeyDown: (event) => {
					if (event.key === "Enter" || event.key === " ") {
						event.preventDefault();
						setExpanded((value) => !value);
					}
				},
				title: tooltip,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "todo-ball-icon",
					children: meta.icon
				}), count > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "todo-ball-badge",
					children: count
				}) : null]
			}), expanded ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "todo-ball-panel",
				ref: panelRef,
				style: panelStyle,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "todo-ball-panel-head",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("h3", {
						className: "todo-ball-panel-title",
						children: [t("DSH 活跃"), count > 0 ? ` (${count})` : ""]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: "todo-btn",
						"aria-label": t("关闭"),
						onClick: () => setExpanded(false),
						children: "✕"
					})]
				}), count === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "todo-ball-empty",
					children: t("暂无进行中的对话")
				}) : activity.map(renderSession)]
			}) : null] });
		}
		//#endregion
		//#region src/client/sound.ts
		/**
		* 会话提醒音引擎：在页面内播放提醒音，标签页在前台或后台都一致出声。
		*
		* 优先播放自定义音效文件 —— $DSH_HOME/session-attention/session.{mp3,wav,ogg,m4a}，
		* 旧位置 $DSH_HOME/todo-reminder/session.* 仍然有效（拆分前的文件不用搬家）；
		* 都没有时用 WebAudio 现场合成，因此零配置也有声。
		*
		* 浏览器自动播放策略要求先有用户手势才允许出声，所以这里在 document 上挂手势监听
		* 自动解锁：用户在 DSH 里点任何地方即完成解锁，不需要专门操作。
		* @module dsh-session-attention/client/sound
		*/
		/** 每种音色的合成序列：[频率 Hz, 相对起始秒, 时长秒]。 */
		const TONES = {
			info: [[
				880,
				0,
				.12
			], [
				1174.7,
				.13,
				.18
			]],
			success: [
				[
					659.3,
					0,
					.1
				],
				[
					880,
					.1,
					.1
				],
				[
					1318.5,
					.2,
					.24
				]
			],
			warning: [[
				740,
				0,
				.16
			], [
				587.3,
				.19,
				.26
			]],
			danger: [
				[
					932.3,
					0,
					.1
				],
				[
					698.5,
					.12,
					.1
				],
				[
					932.3,
					.24,
					.1
				],
				[
					698.5,
					.36,
					.2
				]
			]
		};
		/** 自定义音效端点（host 侧先找本模块目录，再回退旧插件目录）。 */
		const SOUND_URL = "/api/attention/sound";
		/** 两次重复播放之间的间隔（秒）。 */
		const REPEAT_GAP = .14;
		let audioContext = null;
		let customBuffer = null;
		let probe = null;
		let unlocked = false;
		let gestureBound = false;
		function contextCtor() {
			const w = window;
			return w.AudioContext ?? w.webkitAudioContext;
		}
		function ensureContext() {
			if (audioContext !== null) return audioContext;
			const Ctor = contextCtor();
			if (Ctor === void 0) return null;
			try {
				audioContext = new Ctor();
			} catch {
				audioContext = null;
			}
			return audioContext;
		}
		/** 探测自定义音效文件；404 / 解码失败则继续用合成音。 */
		async function probeSound() {
			if (probe !== null) return probe;
			const ctx = ensureContext();
			if (ctx === null) return;
			probe = (async () => {
				try {
					const response = await fetch(SOUND_URL, { cache: "no-store" });
					if (!response.ok) return;
					customBuffer = await ctx.decodeAudioData(await response.arrayBuffer());
				} catch {
					customBuffer = null;
				}
			})();
			return probe;
		}
		function unlock() {
			const ctx = ensureContext();
			if (ctx === null) return;
			if (ctx.state === "suspended") ctx.resume().catch(() => {});
			unlocked = true;
			probeSound();
		}
		/**
		* 挂手势监听自动解锁音频（浏览器自动播放策略）。
		* @returns 解除监听的 disposer。
		*/
		function armSoundUnlock() {
			if (gestureBound) return () => {};
			gestureBound = true;
			const events = [
				"pointerdown",
				"keydown",
				"touchstart"
			];
			const onGesture = () => {
				unlock();
			};
			for (const event of events) document.addEventListener(event, onGesture, {
				capture: true,
				passive: true
			});
			return () => {
				for (const event of events) document.removeEventListener(event, onGesture, { capture: true });
				gestureBound = false;
			};
		}
		/** 调度一段合成音；返回这段音的总时长（秒）。 */
		function scheduleSynth(ctx, tone, volume, startAt) {
			let span = 0;
			for (const [frequency, offset, duration] of TONES[tone]) {
				const osc = ctx.createOscillator();
				const gain = ctx.createGain();
				osc.type = "sine";
				osc.frequency.value = frequency;
				const t0 = startAt + offset;
				const t1 = t0 + duration;
				gain.gain.setValueAtTime(1e-4, t0);
				gain.gain.exponentialRampToValueAtTime(Math.max(2e-4, volume), t0 + .012);
				gain.gain.exponentialRampToValueAtTime(1e-4, t1);
				osc.connect(gain).connect(ctx.destination);
				osc.start(t0);
				osc.stop(t1 + .02);
				span = Math.max(span, offset + duration);
			}
			return span;
		}
		/** 调度一次自定义音效播放；返回时长（秒）。 */
		function scheduleBuffer(ctx, buffer, volume, startAt) {
			const source = ctx.createBufferSource();
			const gain = ctx.createGain();
			source.buffer = buffer;
			gain.gain.value = volume;
			source.connect(gain).connect(ctx.destination);
			source.start(startAt);
			return buffer.duration;
		}
		/**
		* 播放一次会话提醒音。
		* @param tone - 音色（合成音时生效）。
		* @param volume - 音量 0..1。
		* @param repeat - 连响次数（1..5）。
		* @returns 是否已成功调度（音频未解锁 / 不支持时返回 false）。
		*/
		function playSound(tone, volume, repeat = 1) {
			const ctx = ensureContext();
			if (ctx === null) return false;
			if (ctx.state === "suspended") ctx.resume().catch(() => {});
			if (!unlocked && ctx.state !== "running") return false;
			const vol = Math.min(1, Math.max(0, volume));
			if (vol === 0) return false;
			const times = Math.min(5, Math.max(1, Math.round(repeat)));
			const buffer = customBuffer;
			let cursor = ctx.currentTime + .02;
			for (let i = 0; i < times; i += 1) {
				const span = buffer !== null ? scheduleBuffer(ctx, buffer, vol, cursor) : scheduleSynth(ctx, tone, vol, cursor);
				cursor += span + REPEAT_GAP;
			}
			return true;
		}
		/** 试听：立即解锁（本次调用来自用户点击，必定允许出声）并播放一次。 */
		function previewSound(tone, volume, repeat = 1) {
			unlock();
			probeSound().then(() => {
				playSound(tone, volume, repeat);
			});
		}
		/** 当前音源说明，用于设置面板提示。 */
		function soundSourceLabel() {
			if (!unlocked) return t("未解锁（在页面里点一下即可）");
			return t(customBuffer !== null ? "自定义音效文件" : "内置合成音");
		}
		//#endregion
		//#region src/client/AttentionLayer.tsx
		/**
		* 提醒层：body 上的全局 React 根。经 SSE 订阅 host 的会话提醒与活动快照；
		* 标签页切到后台时，把「需要你操作」的提醒转成系统原生通知 + 提醒音。
		*
		* 只在标签页**不可见**时触发 —— 你正盯着屏幕时不必每轮都被打扰。这里不做
		* 页面内 toast：真在看你不需要它，切走了你也看不见它。
		* @module dsh-session-attention/client/AttentionLayer
		*/
		/**
		* 一条「需要你操作」提醒 → 提醒音 + 系统原生通知。
		* 开启提醒音后系统通知静音，由音效引擎单独出声，避免「系统叮 + 自定义音效」响两遍；
		* 音频未解锁时交回系统提示音兜底。
		*/
		function fireAttention(event) {
			const attention = (attentionStore.getSnapshot().data?.settings ?? DEFAULT_SETTINGS).attention;
			const played = attention.sound ? playSound(attention.tone, attention.volume, 1) : false;
			if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
			const body = event.sessionTitle !== void 0 && event.sessionTitle !== "" ? `${event.sessionTitle} —— ${t(event.body)}` : t(event.body);
			try {
				const notification = new Notification(t(event.title), {
					body,
					tag: `dsh-attention-${event.kind}-${event.at}`,
					silent: played ? true : !attention.sound
				});
				notification.onclick = () => {
					window.focus();
					if (event.sessionId !== void 0) openSession({
						sessionId: event.sessionId,
						title: event.sessionTitle
					});
					notification.close();
				};
			} catch {}
		}
		function AttentionLayer() {
			(0, react.useEffect)(() => armSoundUnlock(), []);
			(0, react.useEffect)(() => {
				const source = new EventSource("/api/attention/events");
				source.onmessage = (message) => {
					try {
						const envelope = JSON.parse(message.data);
						if (envelope.type === "state" && envelope.state !== void 0) attentionStore.applyState(envelope.state);
						else if (envelope.type === "attention" && envelope.attention !== void 0) {
							attentionStore.applyAttention(envelope.attention);
							if (document.visibilityState === "hidden") fireAttention(envelope.attention);
						} else if (envelope.type === "activity" && envelope.activity !== void 0) attentionStore.applyActivity(envelope.activity);
					} catch {}
				};
				const onVisibility = () => {
					if (document.visibilityState === "visible") attentionStore.refresh();
				};
				document.addEventListener("visibilitychange", onVisibility);
				return () => {
					source.close();
					document.removeEventListener("visibilitychange", onVisibility);
				};
			}, []);
			(0, react.useEffect)(() => {
				if (typeof Notification === "undefined") return;
				if (Notification.permission === "default") Notification.requestPermission().catch(() => {});
			}, []);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ActivityBall, {});
		}
		//#endregion
		//#region src/client/styles.ts
		const STYLE_META = {
			info: {
				label: "提醒",
				icon: "ℹ️"
			},
			success: {
				label: "纪念",
				icon: "✅"
			},
			warning: {
				label: "注意",
				icon: "⚠️"
			},
			danger: {
				label: "紧急",
				icon: "🚨"
			}
		};
		const ATTENTION_CSS = `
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
`;
		/** 注入样式（幂等）。 */
		function injectStyles() {
			document.querySelectorAll("style[data-dsh-att-css]").forEach((el) => el.remove());
			const style = document.createElement("style");
			style.dataset.dshAttCss = "";
			style.textContent = ATTENTION_CSS;
			document.head.appendChild(style);
		}
		//#endregion
		//#region src/client/AttentionPanel.tsx
		/**
		* 设置面板：挂在中心列（会话列）里，由侧边栏「提醒」入口开合。
		* 只管本模块 —— 三类提醒开关、提醒音（音量 / 音色 / 试听 / 音源）、活动悬浮球，
		* 外加系统通知权限状态与「最近一条提醒 / 活跃会话」的只读摘要。
		* @module dsh-session-attention/client/AttentionPanel
		*/
		const PHASE_LABEL = {
			thinking: "思考中",
			tool: "执行工具",
			done: "等待你"
		};
		function formatTime(ms) {
			const d = new Date(ms);
			const pad = (n) => String(n).padStart(2, "0");
			return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
		}
		function AttentionPanel(props) {
			useT();
			const onClose = props.onClose;
			const { data, error, activity, latest } = (0, react.useSyncExternalStore)(attentionStore.subscribe, attentionStore.getSnapshot);
			const { attention, ball } = data?.settings ?? DEFAULT_SETTINGS;
			const [volume, setVolume] = (0, react.useState)(null);
			const shownVolume = volume ?? Math.round(attention.volume * 100);
			const commitVolume = () => {
				if (volume === null) return;
				attentionStore.setAttention({ volume: volume / 100 });
				setVolume(null);
			};
			const [permission, setPermission] = (0, react.useState)(typeof Notification === "undefined" ? "unsupported" : Notification.permission);
			const requestPermission = () => {
				if (typeof Notification === "undefined") return;
				Notification.requestPermission().then((value) => setPermission(value)).catch(() => {});
			};
			const [sourceLabel, setSourceLabel] = (0, react.useState)(soundSourceLabel());
			const refreshSource = () => {
				setSourceLabel(soundSourceLabel());
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "todo-panel",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "todo-header",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "todo-title",
								children: t("🔔 DSH 会话提醒")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "todo-count",
								children: activity.length > 0 ? tp("{count} 个活跃会话", { count: activity.length }) : t("无活跃会话")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "todo-btn",
								title: t("关闭面板（Esc 也可以）"),
								"aria-label": t("关闭"),
								onClick: () => {
									attentionStore.setPanel(false);
									onClose?.();
								},
								children: "✕"
							})
						]
					}),
					error !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "todo-empty",
						children: tp("连接 host 失败：{error}", { error })
					}) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "todo-settings-group",
						children: t("💬 什么时候提醒你（只在切出 DSH 时弹）")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "todo-settings",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								className: "todo-check",
								title: t("agent 完成一轮回复时提醒"),
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: attention.onTurnEnd,
									onChange: (e) => void attentionStore.setAttention({ onTurnEnd: e.target.checked })
								}), t("完成一轮")]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								className: "todo-check",
								title: t("agent 用 ask_user_question 提问时提醒"),
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: attention.onQuestion,
									onChange: (e) => void attentionStore.setAttention({ onQuestion: e.target.checked })
								}), t("提问")]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								className: "todo-check",
								title: t("有审批请求（approve/deny）时提醒"),
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: attention.onApproval,
									onChange: (e) => void attentionStore.setAttention({ onApproval: e.target.checked })
								}), t("审批")]
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "todo-settings-group",
						children: t("🔊 提醒音")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "todo-settings",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "todo-settings-label",
								children: t("响铃")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								className: "todo-check",
								title: t("关掉后只有系统通知，没有页面内音效"),
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: attention.sound,
									onChange: (e) => void attentionStore.setAttention({ sound: e.target.checked })
								}), t("出声")]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "todo-settings-hint",
								children: t("音量")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								className: "todo-range",
								type: "range",
								min: 0,
								max: 100,
								step: 5,
								value: shownVolume,
								onChange: (e) => setVolume(Number(e.target.value)),
								onPointerUp: commitVolume,
								onKeyUp: commitVolume,
								onBlur: commitVolume,
								title: t("会话提醒音量")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "todo-settings-hint",
								children: [shownVolume, "%"]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "todo-settings-hint",
								children: t("音色")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
								className: "todo-select",
								value: attention.tone,
								onChange: (e) => void attentionStore.setAttention({ tone: e.target.value }),
								title: t("用哪种音色"),
								children: REMINDER_STYLES.map((style) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("option", {
									value: style,
									children: [
										STYLE_META[style].icon,
										" ",
										t(STYLE_META[style].label)
									]
								}, style))
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "todo-btn",
								onClick: () => {
									previewSound(attention.tone, shownVolume / 100, 1);
									window.setTimeout(refreshSource, 400);
								},
								title: t("试听提醒音"),
								children: ["🔈 ", t("试听")]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "todo-btn",
								title: t("在文件管理器里打开音效文件所在目录"),
								onClick: () => void attentionStore.openSoundDir(),
								children: ["📂 ", t("打开文件夹")]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "todo-settings-hint",
								children: tp("音源 {sourceLabel}", { sourceLabel: t(sourceLabel) })
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "todo-settings-hint",
								children: t("自定义音效：$DSH_HOME/session-attention/session.mp3（旧位置 todo-reminder/session.mp3 仍有效）")
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "todo-settings-group",
						children: t("🖥 系统通知")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "todo-settings",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "todo-settings-label",
								children: t("权限")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "todo-settings-hint",
								children: permission === "granted" ? t("已授权") : permission === "denied" ? t("已被拒绝（需在浏览器/系统设置里放开）") : permission === "unsupported" ? t("当前环境不支持") : t("未授权")
							}),
							permission === "default" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "todo-btn",
								onClick: requestPermission,
								children: t("开启系统通知")
							}) : null
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "todo-settings-group",
						children: t("🫧 活动悬浮球")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "todo-settings",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "todo-settings-label",
								children: t("悬浮球")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								className: "todo-check",
								title: t("显示 DSH 活跃会话的悬浮球；关闭后页面上不再出现"),
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: ball.enabled,
									onChange: (e) => void attentionStore.setBall({ enabled: e.target.checked })
								}), t("显示")]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								className: "todo-check",
								title: t("拖动松手后自动吸附到最近的左右边缘"),
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: ball.snapToEdge,
									onChange: (e) => void attentionStore.setBall({ snapToEdge: e.target.checked })
								}), t("边缘吸附")]
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "todo-settings-group",
						children: t("📋 最近")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "todo-settings",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "todo-settings-label",
							children: t("最近提醒")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "todo-settings-hint",
							children: latest === null ? t("还没有提醒过") : `${formatTime(latest.at)} ${t(latest.title)}${latest.sessionTitle !== void 0 ? " · " + latest.sessionTitle : ""}`
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "todo-settings",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "todo-settings-label",
							children: t("活跃会话")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "todo-settings-hint",
							children: activity.length === 0 ? t("空闲") : activity.map((item) => `${item.sessionTitle ?? item.sessionId.slice(0, 8)}：${t(PHASE_LABEL[item.phase] ?? item.phase)}${item.tool !== void 0 ? "（" + item.tool + "）" : ""}`).join(" ｜ ")
						})]
					})
				]
			});
		}
		//#endregion
		//#region src/client/panel-seat.tsx
		/**
		* 官方面板座位注册（DSH 0.2 起）。
		*
		* 以前是 DOM 注入：自己造一个 <button> 塞进侧边栏、再造一个绝对定位的浮层盖住对话列。
		* 那样行框、图标、高亮、折叠态、面板切换全得自己模仿，别插件一动布局就会错位甚至盖满界面。
		*
		* 现在改成往外壳自己的座位注册：
		*   sidebar.panellist —— 只画一个图标，行框/标签/高亮/折叠/点击切换都归外壳；
		*   main             —— 页面只在「本面板被选中」时才由外壳挂载，没选中时对话列完全不受影响。
		* 两者都走 slots.inject：外壳没声明该座位就什么都不做（不报错、不拖垮启动）。
		* @module dsh-session-attention/client
		*/
		/** 面板 id：侧边栏行与主视图页面共用它，也是 layout.selectPanel 的取值。 */
		const PANEL_ID = "session-attention";
		/**
		* 行序：待办 30 / 提醒 31。
		* 两个插件是一套组合，外壳按 order 排序；以前两边都写 30，谁在上谁在下
		* 取决于注册先后（换个加载顺序就翻转），所以这里显式错开。
		*/
		const PANEL_ORDER = 31;
		/** 行图标：外壳给尺寸与选中态，本组件只画 glyph。 */
		function PanelIcon({ size }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				"data-dsh-panel-entry": PANEL_ID,
				width: size,
				height: size,
				viewBox: "0 0 16 16",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "1.3",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M8 2.2a4 4 0 0 0-4 4v2.4L3 11h10L11.9 8.6V6.2a4 4 0 0 0-4-4Z" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M6.6 12.8a1.5 1.5 0 0 0 2.8 0" })]
			});
		}
		/** 注册侧边栏行 + 主视图页面。 */
		function registerPanel(ctx) {
			const slots = ctx.slots;
			const disposers = [];
			disposers.push(slots.inject("sidebar.panellist", () => slots.register({
				name: "sidebar.panellist",
				id: PANEL_ID,
				order: PANEL_ORDER,
				label: () => t("提醒")
			}, PanelIcon)));
			const Page = () => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "todo-panel-page",
				"data-dsh-plugin": "session-attention-layer",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(AttentionPanel, { onClose: () => closePanel(ctx) })
			});
			disposers.push(slots.inject("main", () => slots.register({
				name: "main",
				key: PANEL_ID
			}, Page)));
			return () => {
				for (const dispose of disposers.splice(0)) try {
					dispose();
				} catch {}
			};
		}
		/**
		* 显式关闭：只在用户点面板里的 ✕ 时调用 —— 让外壳把主视图切回对话。
		* 刻意不做任何自动/订阅式的切换：之前那版订阅在挂载时就触发了一次，
		* 表现就是「插件一加载，界面自己跳回会话」，把你正在看的页面顶掉。
		* 选中态完全由外壳拥有，本插件只写不读。
		*/
		function closePanel(ctx) {
			try {
				ctx.layout?.selectPanel?.(null);
			} catch (error) {
				console.warn("[dsh-session-attention] 切回对话失败:", error);
			}
		}
		/**
		* 悬浮层（提醒 toast + 会话活动悬浮球）注册进外壳的 shell.overlay 座位：
		* 这是「整帧浮动层，位于所有列之上」。以前是自己 append 到 document.body ——
		* 于是外壳停用插件时只回收了它的座位内容，我们的节点留在页面上（悬浮窗不消失）。
		* 顺序 61：待在办条（60）之后注册，浮层之间不会互相盖住。
		*/
		function registerOverlay(ctx) {
			const slots = ctx.slots;
			return slots.inject("shell.overlay", () => slots.register({
				name: "shell.overlay",
				id: "session-attention-layer",
				order: 61
			}, AttentionLayer));
		}
		//#endregion
		//#region src/client/index.tsx
		/**
		* dsh-session-attention 浏览器半：注入样式，注册外壳的三个官方座位 ——
		* 侧边栏「提醒」行、设置面板页、全局浮层（提醒 toast + 会话活动悬浮球）。
		* 另外把「会话标题解析」与「点击跳转会话」两项能力登记给浮层使用。
		* 失败策略：座位注册异常只记录、不抛出（外部插件不得拖垮 GUI 启动）。
		* @module dsh-session-attention/client
		*/
		/** 依赖的外壳服务：会话列表（取标题）、ui-workspace（跳会话）、官方座位、布局。 */
		const inject = [
			"sessions",
			"uiWorkspace",
			"slots",
			"layout"
		];
		function apply(ctx) {
			injectStyles();
			const disposers = [];
			const locale = ctx.get?.("locale");
			disposers.push(attachLocale(locale));
			disposers.push(setSessionTitleResolver((sessionId) => {
				const row = (ctx.sessions?.list)?.getSnapshot?.()?.byId?.[sessionId];
				if (row === void 0 || row.blank === true) return void 0;
				const title = typeof row.title === "string" ? row.title.trim() : "";
				return title === "" ? void 0 : title;
			}));
			disposers.push(setSessionOpener((target) => {
				let service;
				try {
					service = ctx.uiWorkspace;
				} catch {
					service = void 0;
				}
				if (service !== void 0 && typeof service.openSession === "function") try {
					service.openSession(target.sessionId);
					console.info("[dsh-session-attention] 已走官方接口跳转会话", target.sessionId);
					return true;
				} catch (error) {
					console.warn("[dsh-session-attention] uiWorkspace.openSession 失败，退回侧边栏点击", error);
				}
				return (async () => {
					for (let attempt = 0; attempt < 2; attempt += 1) {
						const row = resolveSessionRow(target);
						if (row !== void 0) {
							(row.querySelector("button, [role=\"button\"]") ?? row).click();
							return true;
						}
						await new Promise((resolve) => {
							window.setTimeout(resolve, 16);
						});
					}
					console.warn("[dsh-session-attention] 侧边栏里定位不到该会话行，跳转失败", target.sessionId, target.title);
					return false;
				})();
			}));
			try {
				disposers.push(registerPanel(ctx));
			} catch (error) {
				console.error("[dsh-session-attention] 面板座位注册失败:", error);
			}
			try {
				disposers.push(registerOverlay(ctx));
			} catch (error) {
				console.error("[dsh-session-attention] 悬浮层注册失败:", error);
			}
			/** 统一清理：幂等（splice 后为空即无事），dispose 事件与返回值共用。 */
			const cleanup = () => {
				for (const dispose of disposers.splice(0)) try {
					dispose();
				} catch {}
			};
			try {
				const onDispose = ctx.on;
				if (typeof onDispose === "function") onDispose.call(ctx, "dispose", cleanup);
			} catch {}
			return cleanup;
		}
		//#endregion
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map