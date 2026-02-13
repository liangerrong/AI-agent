# A-Share Deep Research Agent — CLAUDE.md

> 项目根目录：`C:\Users\leo\Desktop\Python\AI agent\`
> 主包目录：`temp_pi_mono\packages\ashare-research-agent\`
> 当前分支：`003-industry-protocol-refactor`
> 最后更新：2026-02-21

---

## 项目定位

基于 DeepSeek V3（数据相) + GLM-5（分析相）的 A 股垂直深度投研 Agent，聚焦指定行业内公司的自动化研究与 DCF 估值。

---

## 模型分工（当前配置）

| 角色 | 模型 | 触发相 | API Key |
|------|------|--------|---------|
| 数据/规划（cheap） | DeepSeek V3 | 公司: 0,1,1.1,1.5,7 / 行业: 0,1,2,6,8 | `DEEPSEEK_API_KEY` |
| 分析/综合（power） | GLM-5 (ZhipuAI) | 公司: -1,2,3,3.5,4,5,6 / 行业: -1,3,4,5 | `GLM_API_KEY` |

- GLM-5 endpoint: `https://api.z.ai/api/paas/v4`
- model ID 默认 `glm-5`，可通过 `GLM_MODEL_ID` 环境变量覆盖
- 文档参考: https://docs.z.ai/guides/llm/glm-5

---

## 关键架构约束（禁止违反）

1. **不得修改** `src/core/agent-session.ts` 和 `src/core/sdk.ts`（004 约束）
2. **不得删除** `src/modes/`, `src/core/export-html/`, `src/core/extensions/`, `src/core/compaction/`, `src/core/bash-executor.ts`（agent-session.ts 直接依赖）
3. **bash-executor** 是 AkShare Python 桥接的通道，删除会导致财务数据拉取失效
4. Session-per-Phase 架构：每个 Phase 独立 LLM 会话，不共享上下文（公司 Phase 0-1.5 除外，已合并为一次 batch 调用）
5. 协议文件（`Industry Research.md`, `Deep Research.md`）在**根目录**，不在包目录内

---

## 已实施的关键优化

### 本 session 完成
| # | 变更 | 文件 |
|---|------|------|
| Fix-1 | DELIVERABLE_RE 增加扩展名过滤，修复 Phase 1.1 budget 参数被误识别为 deliverable | `protocol/index.ts` |
| Fix-2 | Retry prompt 工具名 `write_to_file` → `write` | `runner/industry.ts`, `runner/company.ts` |
| Fix-3 | 去除 `Industry Research.md` Phase 2 的 CSV deliverable | `Industry Research.md` |
| Fix-4 | Phase 3/3.5 注入搜索预算硬限制（10 search / 8 fetch / 3 iter） | `runner/company.ts` |
| Fix-5 | `execSync` → `execFileAsync` 非阻塞预拉取 | `runner/company.ts` |
| Opt-1 | 公司 Phase 0+1+1.1+1.5 合并为单次 LLM 调用（节省 ~3 次 API 往返） | `runner/company.ts` |
| Opt-2 | 替换 power model: Claude → GLM-5 (ZhipuAI, `api.z.ai`) | `model-config.ts`, `.env` |
| Opt-3 | 新增 `DCFEngine`：纯数学 DCF 计算（Gordon Growth + FCF 折现），消除 LLM 估值幻觉 | `valuation/dcf-engine.ts` |
| Opt-4 | 新增 `DCFValidator`：Zod schema 验证 LLM 输出 JSON，生成可读错误反馈给 LLM 自纠 | `valuation/dcf-validator.ts` |

---

## 目录结构

```
AI agent/                            ← 项目根目录（也是 Git 仓库根）
├── CLAUDE.md                        ← 本文件
├── PROJECT_STATUS.md                ← 项目状态总览（每次重大进展后更新）
├── Industry Research.md             ← 行业研究协议 (I-Phase 0-6)
├── Deep Research.md                 ← 公司研究协议 (Phase 0-7)
├── Industry Research.md.bak         ← 旧版协议备份
├── specs/                           ← 规格文档
│   ├── 001-ashare-deep-research/
│   ├── 002-research-protocol-enhance/
│   ├── 003-industry-protocol-refactor/
│   ├── 004-cost-optimization/
│   └── 005-framework-optimization/
└── temp_pi_mono/
    └── packages/ashare-research-agent/
        ├── src/
        │   ├── cli/
        │   │   └── research.ts      ← 生产 CLI 入口
        │   ├── core/
        │   │   ├── research/
        │   │   │   ├── protocol/    ← ResearchProtocol, PhaseManager, TaskFileManager
        │   │   │   ├── output/      ← DCFParamsGenerator, PRManager
        │   │   │   └── runner/      ← IndustryRunner, CompanyRunner, BatchCoordinator
        │   │   ├── valuation/
        │   │   │   ├── dcf-engine.ts    ← DCF 数学计算引擎（避免 LLM 幻觉）
        │   │   │   └── dcf-validator.ts ← LLM JSON 输出 Zod 验证器
        │   │   ├── model-config.ts  ← DeepSeek + GLM-5 模型配置
        │   │   └── sdk.ts           ← createAgentSession() 工厂
        │   └── index.ts
        ├── scripts/
        │   ├── run-research.ts      ← 开发入口
        │   ├── cost-test.ts         ← 集成测试
        │   ├── industry-test.ts     ← 行业研究测试
        │   ├── prefetch_financial_data.py
        │   └── akshare_bridge.py
        └── test/
            ├── phase-model-config.test.ts   ← 27/27 通过（基线）
            ├── phase-context.test.ts
            └── protocol-slicing.test.ts
```

---

## 常用命令

所有命令在 `temp_pi_mono/` 目录下执行。

```bash
# 单元测试（基线 27/27）
npx vitest run \
  packages/ashare-research-agent/test/phase-model-config.test.ts \
  packages/ashare-research-agent/test/phase-context.test.ts \
  packages/ashare-research-agent/test/protocol-slicing.test.ts

# 行业研究（生产 CLI）
npx tsx packages/ashare-research-agent/src/cli/research.ts industry "建筑"

# 公司研究
npx tsx packages/ashare-research-agent/src/cli/research.ts company 601668

# Dry run（不调用 LLM，仅初始化文件）
npx tsx packages/ashare-research-agent/src/cli/research.ts industry "Cement" --dry-run

# 行业研究测试脚本
npx tsx packages/ashare-research-agent/scripts/industry-test.ts

# 集成测试（建筑业 + 601668/601186）
npx tsx packages/ashare-research-agent/scripts/cost-test.ts
```

---

## Spec 完成状态

| Spec | 名称 | 状态 |
|------|------|------|
| 001 | A-Share Deep Research Agent | ⚠️ 部分完成（US5/US6 待定） |
| 002 | Research Protocol Enhancement | ⚠️ 部分完成（Phase 8 Polish 待定） |
| 003 | Industry Protocol Refactor | ⚠️ 接近完成（E2E 验证待执行） |
| 004 | Cost Optimization | ✅ 完成 |
| 005 | Framework Optimization | ✅ 完成 |

---

## 待办（按优先级）

### P0 — 下一步立即执行
1. **E2E 冒烟测试（GLM-5）**：运行 `industry-test.ts`，验证 GLM-5 能正确调用、创建 deliverables、通过 Phase 验证
2. **修复 `cli/research.ts` TS 编译错误**：`checkCompletionOnly` 字段缺失（`ResearchConfig` 类型不匹配）

### P1 — 质量验证
3. **003 T008**：验证 task.md 断言（no-company-leakage check），更新 `industry-test.ts`
4. **完整 E2E**：`--industry "建筑" --tickers "601668,601186"` 运行，检查 DCF JSON 质量与格式
5. **GLM-5 tool-calling 兼容性**：确认 `write` / `search` / `read_url` 工具在 GLM-5 下正常工作

### P2 — 功能扩展
6. **002 Phase 8 Polish**：barrel exports + integration test
7. **001 US5**：风险事件监控
8. **001 US6**：交易模拟

---

## 环境要求

- Node.js + npm（在 `temp_pi_mono/` 运行 `npm install`）
- Python + pip（`pip install akshare pandas requests`）
- `.env` 文件位于项目根目录，含：
  - `DEEPSEEK_API_KEY`
  - `GLM_API_KEY`（ZhipuAI，格式：`<id>.<secret>`）
  - `MODEL_PROVIDER=glm`
  - 可选：`GLM_MODEL_ID`（默认 `glm-5`）
