# OpenCode / Zed IDE / Kilo Code 中转接入排错与费用换算指南

面向 **OpenCode**、**Zed IDE** 与 **Kilo Code** 用户的无密钥脱敏配置模板、`/v1` 路径拼接排错对照与离线费用换算脚本（全部本地运行，不上传 API Key、账单或对话内容）。

> **2026-12-12 官网可达性监控基线（[jvlangai.com/alive](https://jvlangai.com/alive?utm_source=github&utm_medium=readme&utm_campaign=g1030-18)）**：
> 共收录 **776** 家公开中转站，其中 **356** 家近期稳定、**7** 家近期异常、**410** 家连续失败预警、**3** 家因缺测归为证据不足。
> **重要边界声明**：官网可访问仅代表最近一次 HTTP/状态探测可达，**不代表 API 真实调用通过、计费一致、无掺水或资金安全**；不作任何安全承诺与无依据排名。充值前请自行小额核验并查看实时存活页。

---

## 四大常用工具直达（浏览器本地运行，零上传）

- **协议与路径排错（解决 `404 /v1/v1` 与 Base URL 拼接错误）**：[工作流与客户端中转配置器](https://jvlangai.com/tools/workflow-relay-config?utm_source=github&utm_medium=readme&utm_campaign=g1030-18)
- **余额换算（算清充了多少实付、每次扣减折合多少人民币）**：[API 余额换算器 #calculator](https://jvlangai.com/guides/api-cost?utm_source=github&utm_medium=readme&utm_campaign=g1030-18#calculator)
- **汇率与分组倍率核对（对比不同充值比例与倍率差异）**：[倍率与汇率换算工具](https://jvlangai.com/tools/relay-rate-auditor?utm_source=github&utm_medium=readme&utm_campaign=g1030-18)
- **充值前核实官网可达状态与连续失败记录**：[中转站存活榜 /alive](https://jvlangai.com/alive?utm_source=github&utm_medium=readme&utm_campaign=g1030-18)

*(辅助参考：[双线路配置生成器](https://jvlangai.com/tools/config-generator?utm_source=github&utm_medium=readme&utm_campaign=g1030-18) · [Prompt Cache 缓存 ROI 模拟器](https://jvlangai.com/tools/cache-roi-calc?utm_source=github&utm_medium=readme&utm_campaign=g1030-18) · [官方合规 Coding Plan 对比](https://jvlangai.com/guides/claude-code-coding-plan?utm_source=github&utm_medium=readme&utm_campaign=g1030-18))*

---

## 1. OpenCode / Zed IDE / Kilo Code 常见 `/v1` 路径拼接排错表（无密钥）

这三个客户端底层 SDK 对 `baseURL` / `api_url` 是否自动追加 `/v1/messages` 的规则不同，混用最容易触发 `404` 或 `401`：

| 客户端 | 配置字段 | 是否需手动带 `/v1` | 常见报错与原因 | 推荐写法（占位示例） |
| :--- | :--- | :---: | :--- | :--- |
| **OpenCode** (`@ai-sdk/anthropic`) | `provider.*.options.baseURL` | **需要带 `/v1`** | 漏写 `/v1` 报 `404 Not Found`；多写 `/v1/messages` 报 `404 /v1/messages/messages` | `https://YOUR_RELAY_DOMAIN/v1` |
| **OpenCode** (`@ai-sdk/openai-compatible`) | `provider.*.options.baseURL` | **需要带 `/v1`** | 拼入 `/chat/completions` 导致路径重复 | `https://YOUR_RELAY_DOMAIN/v1` |
| **Zed IDE** (Anthropic Provider) | `language_models.anthropic.api_url` | **不要带 `/v1`** | 手动加 `/v1` 会拼成 `/v1/v1/messages` 返回 `404` | `https://YOUR_RELAY_DOMAIN` |
| **Zed IDE** (OpenAI Compatible) | `language_models.openai_compatible.*.api_url` | **需要带 `/v1`** | 漏写 `/v1` 返回站点首页 HTML 导致 JSON 解析失败 | `https://YOUR_RELAY_DOMAIN/v1` |
| **Kilo Code** (Anthropic Provider) | `anthropicBaseUrl` | **不要带 `/v1`** | 末尾多写 `/v1` 或 `/` 易触发 `404 /v1/v1/messages` | `https://YOUR_RELAY_DOMAIN` |

> 排查路径拼接问题可直接用：[工作流与客户端配置排错工具](https://jvlangai.com/tools/workflow-relay-config?utm_source=github&utm_medium=readme&utm_campaign=g1030-18)。

---

## 2. 账单余额换算示例（虚拟数值，仅演示公式）

**同样扣减 5 个账户余额单位，实际花费相同吗？**

- **假设账户甲**：实付 **80 元**，到账 **100 余额单位** → 每次扣减 5 单位实际摊销：`5 × 80 ÷ 100 = 4.00 元`
- **假设账户乙**：实付 **100 元**，到账 **160 余额单位** → 每次扣减 5 单位实际摊销：`5 × 100 ÷ 160 = 3.125 元`
- 两者相差 **0.875 元**。公式：`本次实际花费 = 本次扣减 × 充值实付 ÷ 实际到账`（到账与扣减须使用同一余额单位；不同站点对同一任务的 token 扣减倍率可能不同，不可仅凭充值比例判断高低）。

把你的账单数字填入在线工具自行核算：[余额换算器 #calculator](https://jvlangai.com/guides/api-cost?utm_source=github&utm_medium=readme&utm_campaign=g1030-18#calculator) · [倍率与汇率换算器](https://jvlangai.com/tools/relay-rate-auditor?utm_source=github&utm_medium=readme&utm_campaign=g1030-18)。

---

## 3. 零依赖本地离线测算脚本与脱敏模板

本仓库提供无网络请求、无 API Key 上传的本地脚本与脱敏配置模板：

```bash
# 使用假设参数估算不同缓存命中率下的月度费用对照（纯本地计算，不发起网络请求）
node scripts/payg-breakeven.mjs --turns 25 --context-k 80 --cache-hit 0.8
```

脱敏配置模板（请先将 `YOUR_RELAY_DOMAIN` 与环境变量替换为本地配置，切勿向公开仓库提交真实密钥）：
- [templates/opencode.json](templates/opencode.json) — OpenCode (`opencode.json`) Anthropic + OpenAI Compatible 双线路模板
- [templates/zed-settings.json](templates/zed-settings.json) — Zed IDE (`settings.json`) 配置模板
- [templates/kilo-code-provider.json](templates/kilo-code-provider.json) — Kilo Code Provider 配置模板

---

## 4. 远程只读 MCP（零安装查存活与公开报价）

```bash
claude mcp add --transport http jvlang https://jvlangai.com/mcp
```

仅读取巨浪 AI 公开聚合的官网可达状态与公开报价快照，无状态、不接收或存储用户 API Key 与提示词。

---

## 5. 商业披露与联系说明

- **商业与广告披露**：巨浪 AI（jvlangai.com）部分合作渠道与官方直充页含广告或返佣，页面均已标注「广告 / 赞助」，赞助不影响自然收录与公开探活数据。
- **成品号 / 官方直充参考**：如不想自行维护中转站与 API Key，可查看 [jvlangai.com/gpt-recharge](https://jvlangai.com/gpt-recharge?utm_source=github&utm_medium=readme&utm_campaign=g1030-18)（微信：`Fi1oveafs`，昵称 `2EU5`）。
- **统计口径说明**：本文档链接统一使用 `utm_campaign=g1030-18`（共享渠道槽位，非本仓库独占），仅做聚合访问统计，不记录个人标识或账单数据。
