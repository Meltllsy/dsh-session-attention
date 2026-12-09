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
import type { IncomingMessage, ServerResponse } from 'node:http';
/** 宿主 connection 服务的局部类型（只用到这两项，避免硬依赖宿主包）。 */
export interface ConnectionFace {
    trustedHosts?: readonly string[];
    requestRejection?: (request: unknown) => number | undefined;
}
/** 闸门：返回状态码表示拒绝，undefined 表示放行。 */
export type Gate = (req: IncomingMessage) => number | undefined;
/** 构造闸门。`getConnection` 每次调用都重新取，宿主服务可能是后挂上的。 */
export declare function makeGate(getConnection: () => ConnectionFace | undefined): Gate;
/** 被拒绝就地回包并返回 true；放行返回 false。 */
export declare function refuseUntrusted(gate: Gate, req: IncomingMessage, res: ServerResponse): boolean;
