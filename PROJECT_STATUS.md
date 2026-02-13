# A-Share Deep Research Agent — 项目状态 (005)

> 最后更新: 2026-02-19
> 状态: 框架优化完成，下一步执行 003 (Industry Protocol Refactor)
> 当前分支: `003-industry-protocol-refactor`

---

## 项目概述

基于 DeepSeek V3 的 A 股垂直深度投研 Agent，聚焦指定行业内公司的自动化研究。

核心特性：
- **Session-per-Phase 架构**: 每个阶段独立 LLM Session，上下文恒定（每 Phase ~1-30K tokens）。
- **Prompt Slicing**: 仅注入当前 Phase 相关的协议切片（Phase -1 ~1.7K, Phase 0 ~1.3K）。
- **Financial Data Pre-fetching**: Python (akshare) 预取财务数据，消除 LLM 搜索幻觉。
- **Model Tiering**: 数据收集 Phase 用 DeepSeek V3，分析 Phase 可配置高能力模型。
- **Protocol-driven Research**: 完整执行 Industry Research.md / Deep Research.md 协议。

---

## 当前架构

```
packages/ashare-research-agent/
├── src/
│   ├── cli/
│   │   └── research.ts              ← 生产 CLI 入口 (005新增)
│   └── core/
│       ├── research/
│       │   ├── protocol/            ← ResearchProtocol, PhaseManager, TaskFileManager
│       │   ├── output/              ← DCFParamsGenerator, PRManager
│       │   └── runner/              ← IndustryRunner, CompanyRunner, BatchCoordinator
│       ├── model-config.ts          ← DeepSeek/Anthropic 模型配置
│       └── sdk.ts                   ← createAgentSession() 工厂
├── scripts/
│   ├── run-research.ts              ← 开发入口 (兼容保留)
│   ├── cost-test.ts                 ← 集成测试 (建筑业)
│   ├── industry-test.ts             ← 行业研究单项测试
│   ├── prefetch_financial_data.py   ← AkShare 批量预取
│   └── akshare_bridge.py            ← 单项数据查询
└── test/
    ├── phase-model-config.test.ts   ← 27/27 通过
    ├── phase-context.test.ts
    └── protocol-slicing.test.ts
```

协议文档（根目录）：
- `Industry Research.md` — 行业研究协议 (I-Phase 0-6)
- `Deep Research.md` — 公司研究协议 (Phase 0-7)

---

## 如何运行

### 安装依赖

```bash
cd temp_pi_mono
npm install
pip install akshare pandas requests
```

### 生产 CLI（推荐）

```bash
# 行业研究
npx tsx packages/ashare-research-agent/src/cli/research.ts --industry "建筑"

# 公司研究（单个）
npx tsx packages/ashare-research-agent/src/cli/research.ts --tickers "601668"

# 行业 + 批量公司研究
npx tsx packages/ashare-research-agent/src/cli/research.ts \
  --industry "建筑" \
  --tickers "601668,601186" \
  --concurrency 2

# 仅初始化规划文件（不调用 LLM）
npx tsx packages/ashare-research-agent/src/cli/research.ts \
  --industry "Cement" --init-only

# 查看帮助
npx tsx packages/ashare-research-agent/src/cli/research.ts --help
```

### 开发与测试

```bash
# 单元测试（研究管道，27/27）
npx vitest run \
  packages/ashare-research-agent/test/phase-model-config.test.ts \
  packages/ashare-research-agent/test/phase-context.test.ts \
  packages/ashare-research-agent/test/protocol-slicing.test.ts

# 集成测试（建筑业，验证 50K token 限制）
npx tsx packages/ashare-research-agent/scripts/cost-test.ts

# 行业研究单项测试
npx tsx packages/ashare-research-agent/scripts/industry-test.ts

# 财务数据预取测试（601668）
python packages/ashare-research-agent/scripts/test_prefetch.py
```

### 报告产出

```
packages/ashare-research-agent/reports/
├── _industry_建筑/                    ← 行业研究产出
│   ├── task.md                        ← 执行进度跟踪
│   ├── implementation_plan.md         ← 研究计划
│   ├── 00_industry_scope.md
│   ├── 03_dcf_parameters.md           ← DCF 锚定参数
│   └── ...
└── 中国建筑_601668/                   ← 公司研究产出
    ├── task.md
    ├── [ticker]_dcf_params.json       ← 机器可读 DCF
    └── ...
```

---

## Spec 演进与完成状态

| Spec | 名称 | 状态 | 说明 |
|------|------|------|------|
| 001 | A-Share Deep Research Agent | ⚠️ 部分完成 | Phase 1-3 ✅；Phase 4-9 由 002-004 以不同架构实现；US5/US6 待定 |
| 002 | Research Protocol Enhancement | ⚠️ 部分完成 | Phase 1-6 (US1-US4) ✅；Phase 7 (CLI) ✅(005完成)；Phase 8 (Polish) 待 |
| 003 | Industry Protocol Refactor | ⚠️ 接近完成 | T001-T007 ✅；仅剩 T008-T009 验证步骤 |
| 004 | Cost Optimization | ✅ 完成 | Session-per-Phase, Token 预算, 模型分层全部通过 |
| 005 | Framework Optimization | ✅ 完成 | 删除遗留 TUI 入口，新建生产 Research CLI |

---

## 下一步计划（按优先级）

### 1. 完成 003 — Industry Protocol Refactor（当前分支）

**状态更新**：经代码审查，T002-T007 均已在 002/004/005 中实现，剩余只有验证步骤。

- [x] T002: `Industry Research.md` 已重构为独立协议，无 "Deep Research Phase X" 引用
- [x] T003-T005: IndustryRunner 已使用 PhaseManager + task.md（002实现）
- [x] T006: System prompt 仅从 `Industry Research.md` 切片，无公司上下文（002/004实现）
- [x] T007: CLI 支持 `--industry` 独立运行（005实现）
- [ ] **T008**: 更新 `scripts/industry-test.ts`，加入 task.md 断言 + 无公司泄漏检查
- [ ] **T009**: 执行端到端测试 `scripts/industry-test.ts`，验证完整行业研究流程

### 2. E2E 验证 — 601668 中国建筑首次完整运行

**为何优先**: 所有架构工作需要一次真实研究来验证端到端质量。

- 运行完整研究：`--industry "建筑" --tickers "601668"`
- 检查 `601668_dcf_params.json` 是否包含合理的 WACC/增长率/内在价值
- 验证 `task.md` 所有 Phase 标记为 `[x]`
- 评估报告质量（是否覆盖业务分析、竞争格局、DCF 映射）

### 3. 002 Phase 8 Polish（选做）

- T032: `src/core/research/index.ts` barrel exports
- T033: Integration test (init-only + deliverable tree 验证)

### 4. US5 — 风险事件监控（P2，001 Phase 7）

从研究报告的 "Risk Monitoring Plan" 解析触发条件，定时检查 AkShare 数据。

### 5. US6 — 交易模拟（P3，001 Phase 8）

基于内在价值/市场价格乖离，模拟 Buy/Sell 决策。
