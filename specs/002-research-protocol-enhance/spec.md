# Feature Specification: Deep Research Protocol Enhancement — SDK-Driven Industry & Company Research

**Feature Branch**: `002-research-protocol-enhance`
**Created**: 2026-02-17
**Status**: Draft (Clarification in progress)
**Input**: "关于单个公司的深度调研框架在 Deep Research.md 上修改：在开头加入新建 task 和 implementation plan md 文件环节，并完成后自检是否完成所有目标。"
**Base Documents**: `Deep Research.md` (Phase 0–7), `Industry Research.md` (I-Phase 0–6)

## Context & Motivation

The current Deep Research protocol is designed for human-driven, single-company manual execution. This enhancement transforms it into an **SDK-driven, high-concurrency research pipeline** while preserving the structured quality of the original protocol (full `/RESEARCH/[project_name]/` deliverable tree).

Three gaps are addressed:

1. **No structured planning phase**: Research begins without task/plan files, making progress tracking and resumption difficult.
2. **No completion verification**: After delivery, there's no self-check to verify all objectives/hypotheses/deliverables are addressed.
3. **No unified industry→company workflow**: Industry-level and company-level research are disconnected. DCF parameters are scattered rather than concentrated in a dedicated file for downstream mapping.

## Clarifications

### Session 2026-02-17

- Q: DCF 参数输出文件格式？ → A: JSON + MD 双文件。`[ticker]_dcf_params.json` 供映射模块机器读取，`dcf_parameters.md` 供人审阅。
- Q: Deep Research.md / Industry Research.md 如何注入 SDK 会话？ → A: System Prompt 注入。将协议全文作为 `systemPrompt`，行业模板通过首轮工具调用（RAG）注入。
- Q: 行业知识 PR 审批方式？ → A: 分级审批。新增数据点自动合并，修改已有参数需人工确认。

## User Scenarios & Testing

### User Story 1 — Research Initialization with Task/Plan File Creation (Priority: P1)

When the system starts a research (industry or company), it **first** creates structured planning files (`task.md` and `implementation_plan.md`) before any research phase, making the workflow traceable and resumable.

**Why this priority**: SDK-driven concurrent execution demands structured state tracking — without it, partial failures and long-running sessions become unrecoverable.

**Acceptance Scenarios**:

1. **Given** a "深度研究 601668" invocation, **When** the system starts, **Then** it creates `/RESEARCH/中国建筑_601668/task.md` with a checklist covering all expected Phases and deliverables.
2. **Given** task.md exists, **When** each Phase starts/completes, **Then** the checkbox status updates (`[ ]` → `[/]` → `[x]`).
3. **Given** task.md from a prior interrupted run, **When** the system restarts, **Then** it resumes from the last incomplete Phase.

---

### User Story 2 — Industry Research Produces Shared Knowledge & DCF Parameters (Priority: P1)

Following `Industry Research.md`, the system first researches an industry to produce a shared parameter template (including DCF anchors), then concurrent company research references it via RAG.

**Why this priority**: Industry-first research eliminates redundant work (saves 40-50% per company) and ensures cross-company consistency.

**Acceptance Scenarios**:

1. **Given** "行业研究 建筑", **When** completed, **Then** `/RESEARCH/_industry_建筑/03_dcf_parameters.md` contains WACC, growth, margin anchors with confidence levels.
2. **Given** industry research complete, **When** concurrent company research starts, **Then** each company session reads `_industry_建筑/` as context (RAG).

---

### User Story 3 — Concurrent Company Research with Pull Request Logic (Priority: P1)

After industry research, the system launches concurrent company research. Each company follows a simplified Deep Research protocol, outputs a dedicated DCF parameter file, and can propose PRs to update the industry knowledge base.

**Why this priority**: High concurrency is a practical necessity for industry-level coverage.

**Acceptance Scenarios**:

1. **Given** industry research and ticker list `["601668", "601186"]`, **When** batch starts, **Then** concurrent sessions run with configurable concurrency limit.
2. **Given** a completed company research, **Then** it outputs `[ticker]_dcf_params.json` (machine-readable) and `dcf_parameters.md` (human-readable) in the company's `/RESEARCH/` folder.
3. **Given** a company discovers a new industry insight (e.g., "PPP回款周期"), **Then** it proposes a PR to update `_industry_建筑/03_dcf_parameters.md`.
4. **Given** one company task fails, **Then** other concurrent tasks continue to completion.

---

### User Story 4 — Completion Self-Check After Delivery (Priority: P1)

After Phase 7 delivery, the system automatically runs a self-check verifying all research contract objectives, hypotheses, and mandatory deliverables.

**Why this priority**: Automated verification catches silently skipped sub-questions or incomplete deliverables.

**Acceptance Scenarios**:

1. **Given** Phase 7 complete, **When** self-check runs, **Then** it verifies: (a) all sub-questions have evidence, (b) all hypotheses have updated probabilities, (c) all mandatory files exist with non-trivial content, (d) `[ticker]_dcf_params.json` is valid and complete.
2. **Given** the self-check finds gaps, **Then** it produces `09_qa/qa_completion_check.md` with per-item PASS/FAIL and overall verdict.

---

### Edge Cases

- **Industry research missing**: If company research starts without industry context, the system should warn and optionally run a lightweight industry init.
- **PR conflict**: Two concurrent companies propose conflicting industry updates — tiered handling: new data points auto-merge, modifications to existing parameters queue for human review.
- **Phase skipped by intensity**: Self-check knows which Phases are mandatory per intensity level (Quick/Standard/Deep/Exhaustive).
- **Token budget exceeded**: Graceful stop with partial output and `[INCOMPLETE]` marker.

## Requirements

### Functional Requirements

- **FR-001 (Init Phase)**: System MUST create `task.md` and `implementation_plan.md` as the first action before Phase 0.
- **FR-002 (Task Structure)**: `task.md` MUST contain a Phase-by-Phase checklist with expected deliverables.
- **FR-003 (Plan Structure)**: `implementation_plan.md` MUST contain: target, scope, intensity, hypotheses template, sub-question skeleton, expected outputs.
- **FR-004 (Progress Tracking)**: `task.md` checkboxes MUST update as Phases start/complete.
- **FR-005 (Industry First)**: System MUST support running `Industry Research.md` protocol before company research, producing `/RESEARCH/_industry_[name]/` with DCF anchors.
- **FR-006 (Concurrent Companies)**: System MUST support concurrent company research with configurable concurrency limit.
- **FR-007 (DCF Dual Output)**: Each company research MUST output both `[ticker]_dcf_params.json` (machine-readable) and `dcf_parameters.md` (human-readable).
- **FR-008 (Industry PR)**: Company research MUST be able to propose updates (PRs) to the industry knowledge base. New data points auto-merge; modifications to existing parameters require human confirmation (tiered approval).
- **FR-009 (Self-Check)**: After delivery, system MUST run automated completion verification.
- **FR-010 (Self-Check Output)**: Self-check MUST produce `09_qa/qa_completion_check.md` with PASS/FAIL per item.
- **FR-011 (Error Isolation)**: In concurrent mode, one task failure MUST NOT affect others.
- **FR-012 (SDK Execution)**: All research execution MUST go through the pi-ai SDK (`createAgentSession`), not manual/human-driven.
- **FR-013 (Structured Storage)**: All outputs MUST follow `/RESEARCH/[project_name]/` directory structure (方案1 quality standard).

### Key Entities

- **TaskFile**: `/RESEARCH/[project_name]/task.md` — Phase checklist with status tracking.
- **ImplementationPlan**: `/RESEARCH/[project_name]/implementation_plan.md` — Research scope and approach.
- **IndustryTemplate**: `/RESEARCH/_industry_[name]/03_dcf_parameters.md` — Shared DCF anchors.
- **CompanyDCFParams**: `/RESEARCH/[project_name]/[ticker]_dcf_params.json` + `dcf_parameters.md` — Per-company DCF dual output.
- **CompletionCheck**: `/RESEARCH/[project_name]/09_qa/qa_completion_check.md` — Validation result.

## Success Criteria

### Measurable Outcomes

- **SC-001**: 100% of research runs create task.md and implementation_plan.md before Phase 0.
- **SC-002**: task.md states correctly reflect phase execution/skip status at completion.
- **SC-003**: Self-check identifies ≥95% of missing deliverables in deliberately incomplete test runs.
- **SC-004**: `[ticker]_dcf_params.json` contains all required DCF fields (WACC components, growth, margins, terminal value) and is valid JSON.
- **SC-005**: Batch N companies completes in < 1.5x single-company time (given sufficient concurrency).
- **SC-006**: Init + Self-Check add < 5% time overhead.

## Assumptions

- Deep Research.md Phase 0–7 structure is stable; this adds Phase -1 and Phase 8 bookends.
- Industry Research.md I-Phase 0–6 structure is stable; integration follows the "引用方式" section already defined in that document.
- Research intensity determines which Phases are mandatory for the self-check.
- The SDK session uses Deep Research.md full text as `systemPrompt` parameter in `createAgentSession`. Industry knowledge template is injected via first-turn tool call (RAG), keeping the system prompt stable across companies.
