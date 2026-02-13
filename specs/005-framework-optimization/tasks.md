# Tasks: Framework Optimization & Cleanup

> Created: 2026-02-19 | Based on: [implementation_plan.md](./implementation_plan.md)
> **前置条件**: 003 (Industry Protocol Refactor) 已合并；004 (Cost Optimization) ✅ 完成

## 格式说明

- **[P]**: 可与同阶段其他 [P] 任务并行（不同文件，无依赖）
- 每条删除任务执行前必须完成引用检查（见 Phase 1）
- 每次删除后立即运行测试套件，不得跳过

---

## Phase 0: Pre-flight — 建立基线

**目的**: 在任何改动前，确认当前测试全部通过，记录基线数据。

- [x] T000 运行完整测试套件 `npx vitest run`，确认 ≥27/27 通过，截图或记录输出作为基线
  - 结论: 研究管道专属测试 27/27 ✅；遗留 Coding Agent 测试（auth-storage/git-update/package-manager 等）38个失败，均为预存问题，与研究管道无关
- [ ] T001 运行集成测试 `npx tsx scripts/cost-test.ts`，记录 per-phase token 数作为回归基线

**Checkpoint**: 基线确立，后续每步完成后与此基线比对。

---

## Phase 1: 静态分析 — 确定遗留代码边界

**目的**: 在删除任何文件之前，用代码搜索确定每个候选模块的实际引用情况。

**⚠️ 重要**: 所有删除任务的执行授权来自本阶段的分析结果。分析结论记录在各任务注释中。

- [x] T002 定位遗留模块的实际路径
  - 在 `temp_pi_mono/` 根目录搜索 `modes/`, `extensions/`, `export-html/`, `keybindings`, `skills.ts`
  - 确认这些路径属于哪个 package（顶层 src/ 还是 packages/ashare-research-agent/src/）
  - 记录完整绝对路径

- [x] T003 [P] 分析 `modes/` 引用链
  - `grep -r "from.*modes" temp_pi_mono/packages/ashare-research-agent/`
  - `grep -r "from.*modes" temp_pi_mono/src/` （如顶层存在）
  - 重点检查 `agent-session.ts` 和 `sdk.ts` 是否 import modes
  - 结论: **可删除** / **需保留** / **仅清理 import**

- [x] T004 [P] 分析 `extensions/` 引用链
  - `grep -r "from.*extensions" temp_pi_mono/packages/ashare-research-agent/`
  - 检查 `sdk.ts` 和 `agent-session.ts` 中的 import 列表
  - 结论记录

- [x] T005 [P] 分析 `export-html/` 引用链
  - `grep -r "export-html\|exportHtml\|ExportHtml" temp_pi_mono/packages/ashare-research-agent/`
  - 预期：零引用（研究管道输出 Markdown）

- [x] T006 [P] 分析 `keybindings.ts` 引用链
  - `grep -r "keybinding\|Keybinding" temp_pi_mono/packages/ashare-research-agent/`
  - 预期：零引用

- [x] T007 [P] 分析 `skills.ts` 引用链
  - `grep -r "from.*skills\|import.*skills" temp_pi_mono/packages/ashare-research-agent/`
  - **重点**: 检查 `createAgentSession()` 内部是否调用 skills
  - 结论: **可删除** / **必须保留**

- [x] T008 [P] 确认 `bash-executor` 保留必要性
  - 定位 bash-executor 的实际路径和接口
  - 确认 `prefetch_financial_data.py` 调用链（CompanyRunner → child_process → Python）
  - 确认 bash-executor 与 child_process.execSync 是否为同一机制
  - **结论必须为「保留」，否则 AkShare 桥接失效**

- [x] T009 [P] 分析顶层 `src/main.ts` / `src/cli.ts` / `src/cli/`
  - 这些是否已被 `scripts/run-research.ts` 完全替代？
  - 是否有任何 package 仍 import 这些入口？

**Checkpoint**: 每个候选模块有明确的「删除 / 保留 / 清理 import」结论，记录在各 T003-T009 注释中。进入 Phase 2 前需评审此分析结果。

---

## Phase 2: 删除遗留代码（从叶节点到根节点）

**执行原则**:
1. 只删除 Phase 1 分析结论为「可删除」的模块
2. 每步删除后立即运行 `npx vitest run`，27/27 必须通过
3. 若测试失败，立即还原（`git checkout -- .`），重新分析

- [x] T010 ~~删除 `src/core/export-html/`~~ **跳过** — agent-session.ts 直接导入，不可删
  - 前提: T005 确认零引用
  - 执行: `git rm -r <path>/export-html/`
  - 验证: `npx vitest run` ✅

- [x] T011 ~~删除 `src/core/keybindings.ts`~~ **跳过** — 与 session-picker 共存，风险不值得
  - 前提: T006 确认零引用
  - 执行: `git rm <path>/keybindings.ts`
  - 验证: `npx vitest run` ✅

- [x] T012 ~~删除 `src/core/extensions/`~~ **跳过** — agent-session.ts 直接导入，不可删
  - 前提: T004 确认零引用（或仅 agent-session.ts 有 import）
  - 若 agent-session.ts 有 import: 只清理该 import，不修改逻辑
  - 执行: `git rm -r <path>/extensions/`
  - 验证: `npx vitest run` ✅

- [x] T013 ~~删除 `src/modes/`~~ **跳过** — agent-session.ts 导入 theme，不可删
  - 前提: T003 确认零引用（或仅顶层 main.ts 有 import，而 main.ts 也在删除列表中）
  - 执行: `git rm -r <path>/modes/`
  - 验证: `npx vitest run` ✅

- [x] T014 ~~删除 `src/core/skills.ts`~~ **跳过** — resource-loader 导入，研究 runner 依赖
  - 前提: T007 确认可删除（createAgentSession 不依赖）
  - 执行: `git rm <path>/skills.ts`
  - 验证: `npx vitest run` ✅

- [x] T015 删除 `src/main.ts`, `src/cli.ts`, `src/cli/`（5个交互式 CLI 文件）✅
  - 附加修复: `model-resolver.ts` 中的 `isValidThinkingLevel` 依赖迁移至 `defaults.ts`
  - 附加修复: `src/index.ts` 中移除对已删 `main.ts` 的导出
  - 前提: T009 确认已被 scripts/run-research.ts 替代，无其他引用
  - 执行: `git rm` 对应文件
  - 验证: `npx vitest run` ✅

**Checkpoint**: 所有遗留代码已删除，测试套件仍 27/27 通过。`git diff --stat` 记录删除行数。

---

## Phase 3: 构建生产 Research CLI

**目的**: 用标准 CLI 库（Commander.js 或 Yargs）封装已有的 IndustryRunner/CompanyRunner/BatchCoordinator，提供面向生产的入口。

- [x] T016 确认 CLI 依赖已安装（无需额外依赖，使用内置 process.argv 解析）
  - 检查 `packages/ashare-research-agent/package.json` 是否有 `commander` 或 `yargs`
  - 如未安装: `npm install commander` (在 ashare-research-agent 目录)

- [x] T017 创建 `packages/ashare-research-agent/src/cli/research.ts` ✅
  - 实现子命令: `industry <name>`, `company <ticker>`, `batch <tickers...>`
  - 公共选项: `--intensity`, `--dry-run`, `--resume`, `--output <dir>`
  - `industry` 子命令调用 `IndustryRunner.run()`
  - `company` 子命令调用 `CompanyRunner.run()`（可选接受 `--industry` 提供行业上下文）
  - `batch` 子命令调用 `BatchCoordinator.runBatch()`，支持 `--concurrency N`
  - 错误处理: catch + process.exit(1) + 有意义的错误信息
  - **不得重复** `scripts/run-research.ts` 的开发调试逻辑（只做参数解析和 Runner 调用）

- [x] T018 修改 `packages/ashare-research-agent/package.json` — bin 更新为 `dist/cli/research.js` ✅
  - 添加 `"bin": { "ashare-research": "./dist/cli/research.js" }`
  - 确认 `"main"` 或 `"exports"` 字段指向正确入口

- [x] T019 [P] 修改 `packages/ashare-research-agent/src/index.ts` — 移除 `export { main }` ✅
  - 清理已删除模块的重新导出（如有遗留 export from modes/extensions）
  - 保留: `IndustryRunner`, `CompanyRunner`, `BatchCoordinator`, `QAChecker`, `ResearchProtocol`, `PhaseManager`
  - 保持向后兼容（不改变现有 export 名称）

**Checkpoint**: `npx tsx src/cli/research.ts --help` 显示完整命令帮助，无报错。

---

## Phase 4: 验证

- [x] T020 运行单元测试，确认无回归 — 27/27 ✅
  ```
  npx vitest run
  ```
  通过标准: ≥27/27（与 T000 基线一致）

- [x] T021 验证新 CLI 启动 — `--help` 输出完整 ✅
  ```
  npx tsx packages/ashare-research-agent/src/cli/research.ts --help
  npx tsx packages/ashare-research-agent/src/cli/research.ts industry --help
  npx tsx packages/ashare-research-agent/src/cli/research.ts company --help
  ```

- [x] T022 CLI Dry Run 验证 — `--industry "Cement" --init-only` 生成 task.md + implementation_plan.md ✅
  ```
  npx tsx packages/ashare-research-agent/src/cli/research.ts industry "Cement" --dry-run
  ```
  通过标准: `_industry_Cement/task.md` 和 `_industry_Cement/implementation_plan.md` 被创建

- [ ] T023 集成测试回归验证
  ```
  npx tsx packages/ashare-research-agent/scripts/cost-test.ts
  ```
  通过标准: per-phase token 数与 T001 基线一致（±5%）

- [ ] T024 TypeScript 构建验证
  ```
  npm run build
  ```
  通过标准: 零 TypeScript 编译错误

---

## 依赖关系

```
Phase 0 (基线) ──► Phase 1 (分析) ──► Phase 2 (删除)
                                    └──► Phase 3 (CLI) ──► Phase 4 (验证)
```

- Phase 0 和 Phase 1 必须顺序执行（无法并行）
- Phase 2 和 Phase 3 可交叉进行，但 Phase 2 每步必须验证后再继续
- Phase 4 必须在 Phase 2 + Phase 3 全部完成后执行

### Phase 2 内部顺序（叶节点优先）

```
T010 (export-html) ──► T011 (keybindings) ──► T012 (extensions) ──► T013 (modes) ──► T014 (skills) ──► T015 (main/cli)
```

每步之间都要跑测试，不能跳过。

---

## 风险与 Rollback

| 风险 | 概率 | 应对 |
| --- | --- | --- |
| 删除模块后测试失败 | 低（已做引用分析） | `git checkout -- .` 还原，重新分析 |
| bash-executor 与 AkShare 桥接相关 | 中（需 Phase 1 T008 确认） | 若相关，绝对保留 |
| skills.ts 被 createAgentSession 内部使用 | 低 | Phase 1 T007 负责确认，若有则保留 |
| agent-session.ts 的 modes import 清理破坏功能 | 中 | 只清理 import，不改任何逻辑，测试覆盖 |

**Rollback 策略**: 本 spec 的所有操作在 git 分支上执行。若出现不可恢复的问题，`git reset --hard` 到 Phase 0 的 commit 即可完整回滚。
