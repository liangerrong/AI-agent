# Tasks: Refactor Industry Research Protocol

**Feature**: Refactor Industry Research Protocol (003)

## Phase 1: Setup

- [x] T001 Backup existing `Industry Research.md` to `Industry Research.md.bak` <!-- id: 0 -->
  - 已完成：`Industry Research.md.bak` 存在于根目录

## Phase 2: User Story 3 - Protocol Decoupling

- [x] T002 [US3] Refactor `Industry Research.md` to be standalone <!-- id: 1 -->
  - 已完成：当前版本已是独立英文协议，无 "Deep Research Phase X" 引用
  - 对比 .bak：旧版中文版写有"本协议是 Deep Research 的 Phase -1"，新版已去除
  - I-Phase 0-6 结构清晰，包含 "No Company Bias" 规则

## Phase 3: User Story 2 - Task-Driven Execution

- [x] T003 [US2] Modify `IndustryRunner` to use PhaseManager <!-- id: 2 -->
  - 已由 002 实现：`industry.ts` line 20 `import { PhaseManager }`, line 88 初始化
- [x] T004 [US2] Implement Execution Loop in `IndustryRunner.ts` <!-- id: 3 -->
  - 已由 002/004 实现：`while (phase)` 循环，每次创建新 session，state 持久化到 task.md
- [x] T005 [US2] Verify `task.md` generation <!-- id: 4 -->
  - 已由 002 实现：IndustryRunner 创建 TaskFileManager，`--init-only` 验证通过

## Phase 4: User Story 1 - Standalone Research & Leak Fix

- [x] T006 [US1] Update System Prompt Construction <!-- id: 5 -->
  - 已由 002/004 实现：IndustryRunner 使用 `protocol.getPhaseSystemPrompt(phase.number)` 切片
  - `protocolPath` 指向 `Industry Research.md`，无公司上下文注入
- [x] T007 [US1] Update CLI to support Industry-only run <!-- id: 6 -->
  - 已由 005 实现：`src/cli/research.ts` 支持 `--industry <name>` 独立运行

## Phase 5: Verification

- [ ] T008 Update `scripts/industry-test.ts` <!-- id: 7 -->
    - Confirm it expects `task.md` in the output directory
    - Add assertion: output does NOT mention specific company tickers (no leakage check)
- [ ] T009 Execute End-to-End Test <!-- id: 8 -->
    - Run `npx tsx packages/ashare-research-agent/scripts/industry-test.ts`
    - Verify `_industry_*/task.md` shows all phases `[x]`
    - Check generated `00_industry_scope.md` for absence of company names

## Dependencies

- US3 (Protocol) -> US2 (Runner) -> US1 (Leak Fix) -> Verification
