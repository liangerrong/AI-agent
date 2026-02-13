# Framework Optimization Plan

**Branch**: `005-framework-optimization` | **Date**: 2026-02-19 | **Depends on**: 003 (Industry Protocol Refactor), 004 (Cost Optimization) ✅

---

## 背景与现状

通过 001→004 的演进，本项目已经是一个成熟的垂直 Research Agent：

| 能力 | 状态 | 来源 |
| --- | --- | --- |
| Session-per-Phase 架构 | ✅ 完成 | 004 |
| IndustryRunner + CompanyRunner | ✅ 完成 | 002/003/004 |
| AkShare 财务数据预取 | ✅ 完成 | 004 |
| PhaseManager + 断点续传 | ✅ 完成 | 002/004 |
| 模型分层 + Prompt Slicing | ✅ 完成 | 004 |
| 单元测试 27/27 通过 | ✅ 完成 | 004 |

**遗留问题**：codebase 从 `pi-agent-core` 模板演化而来，仍带有大量针对通用 Coding Assistant 的交互式/TUI 代码（modes/, extensions/, export-html/ 等），这些对于 Research Agent 完全是死代码，增加维护负担。

**目标**：在不破坏研究管道的前提下，删除遗留交互代码，暴露一个面向生产的 Research CLI。

---

## 硬性约束（不可违反）

> 继承自 **004/spec.md Out of Scope**：

1. **`agent-session.ts` 和 `sdk.ts` 不得修改** — 这两个是 SDK 核心，研究管道依赖其稳定接口
2. **`compaction/` 逻辑不改动** — 虽然当前架构用不到，但 SDK 内部可能依赖
3. **`bash-executor` 必须保留** — `CompanyRunner` 通过 `child_process.execSync` 调用 `prefetch_financial_data.py`（AkShare 桥接），删除会直接破坏财务数据预取
4. **不添加新 LLM provider 支持**

---

## 执行前提

**本 spec 的所有删除操作均以「代码分析确认无引用」为前提**。每次删除前必须：
1. 用 grep/ripgrep 搜索目标模块在 `packages/ashare-research-agent/` 中的所有引用
2. 确认引用数为 0（或所有引用来自同一待删模块内部）
3. 记录搜索命令和结果，作为删除的审计依据

---

## 项目路径约定

```
temp_pi_mono/                              # Monorepo 根目录
├── packages/
│   ├── ashare-research-agent/             # 研究 Agent 包 (主工作区)
│   │   ├── src/
│   │   │   ├── core/
│   │   │   │   ├── research/              # ✅ 研究管道核心 (保留)
│   │   │   │   │   ├── protocol/
│   │   │   │   │   ├── output/
│   │   │   │   │   └── runner/
│   │   │   │   ├── sdk.ts                 # ❌ 不得修改
│   │   │   │   └── model-config.ts        # ✅ 保留
│   │   │   └── index.ts
│   │   ├── scripts/
│   │   │   ├── cost-test.ts               # 集成测试基准
│   │   │   ├── industry-test.ts
│   │   │   ├── run-research.ts            # 当前 CLI 入口（开发用）
│   │   │   ├── akshare_bridge.py
│   │   │   └── prefetch_financial_data.py
│   │   └── test/
│   │       └── *.test.ts                  # 27/27 通过，必须维持
│   └── [pi-agent-core 或其他遗留包]/      # 可能含 modes/, extensions/ 等
├── src/                                   # 可能是顶层遗留代码（需分析）
└── ...
```

> **注意**：`src/modes/`, `src/core/extensions/` 等遗留路径的实际位置（是在 `packages/ashare-research-agent/src/` 还是 monorepo 顶层 `src/`）需在 Phase 1 分析阶段确认。

---

## Phase 1 静态分析结论（已执行，2026-02-19）

对 `src/` 下所有候选模块进行了 grep 引用分析，结论如下：

### 不可删除（`agent-session.ts` 直接导入，而 agent-session.ts 是研究管道的核心依赖）

| 模块 | agent-session.ts 导入位置 | 结论 |
| --- | --- | --- |
| `src/modes/interactive/theme/theme.js` | line 29 `import { theme }` | **保留** |
| `src/core/export-html/` | lines 44-45 `import { exportSessionToHtml }` | **保留** |
| `src/core/extensions/` | lines 46-71 `import { ... }` | **保留** |
| `src/core/compaction/` | lines 33-42 `import { compact, ... }` | **保留**（004 约束） |
| `src/core/bash-executor.ts` | line 32 `import { executeBash }` | **保留**（AkShare 桥接） |
| `src/core/skills.ts` | via `resource-loader.ts` → research runners | **保留** |

### 可删除（研究管道和 scripts/ 中零引用）

| 模块 | 用途 | 结论 |
| --- | --- | --- |
| `src/main.ts` | Coding Agent 交互式 TUI 主入口 | **删除** |
| `src/cli.ts` | Thin wrapper 调用 main() | **删除** |
| `src/cli/args.ts` | 交互式 CLI 参数解析 | **删除** |
| `src/cli/config-selector.ts` | TUI 配置选择组件 | **删除** |
| `src/cli/file-processor.ts` | 文件处理（交互模式用） | **删除** |
| `src/cli/list-models.ts` | 列出模型命令（交互模式用） | **删除** |
| `src/cli/session-picker.ts` | 会话选择器（TUI 用） | **删除** |

---

## 变更计划

### Phase 2：删除遗留 Coding Agent 入口

按如下顺序执行，每步后运行研究管道测试确认无回归：

1. `git rm src/cli/args.ts src/cli/config-selector.ts src/cli/file-processor.ts src/cli/list-models.ts src/cli/session-picker.ts`
2. `git rm src/main.ts src/cli.ts`
3. 运行测试：`npx vitest run test/phase-model-config.test.ts test/phase-context.test.ts test/protocol-slicing.test.ts`

**不删除**：`src/modes/`、`src/core/export-html/`、`src/core/extensions/`、`src/core/compaction/`、`src/core/bash-executor.ts`、`src/core/skills.ts`

### Phase 3：构建生产 Research CLI

将 `scripts/run-research.ts` 的逻辑迁移到正式的 bin 入口。

**[NEW]** `packages/ashare-research-agent/src/cli/research.ts`
- 参数：`--industry <name>`, `--tickers <t1,t2>`, `--intensity`, `--concurrency`, `--provider`, `--output`, `--init-only`, `--help`
- 导入路径从 `../core/...`（因为在 src/cli/ 下，距 core/ 一层）
- 包含 .env 自动加载逻辑
- 替代 `scripts/run-research.ts`

**[MODIFY]** `packages/ashare-research-agent/package.json`
- 将 `"bin"."deep-research"` 从 `"dist/cli.js"` 更新为 `"dist/cli/research.js"`

### Phase 4：验证

| 验证项 | 命令 | 通过标准 |
| --- | --- | --- |
| 研究管道单元测试 | `npx vitest run test/phase-model-config.test.ts test/phase-context.test.ts test/protocol-slicing.test.ts` | 27/27 通过 |
| 新 CLI 启动 | `npx tsx src/cli/research.ts --help` | 显示帮助，无报错 |
| Dry Run 验证 | `npx tsx src/cli/research.ts --industry "Cement" --init-only` | 生成 task.md + plan.md |
| 构建检查 | `npm run build` | 无 TypeScript 编译错误 |

---

## 复杂度说明

| 变更 | 理由 | 替代方案放弃原因 |
| --- | --- | --- |
| 删除 modes/extensions | 这些是通用 Coding Agent 的 TUI 功能，Research Agent 不需要交互界面 | 保留会持续增加维护负担，污染 bundle |
| 保留 bash-executor | AkShare 桥接依赖 child_process（004 架构核心） | 删除会直接破坏财务数据预取 |
| 新增 CLI（而非修改 scripts） | scripts/ 是开发入口，不适合作为生产 bin；新 CLI 有标准参数解析和帮助文档 | 修改 scripts/run-research.ts 没有 bin 路径和标准 CLI 体验 |
| 不修改 agent-session.ts | 004 明确约束；SDK 核心改动风险高 | 任何精简收益不值得引入不稳定性 |
