---
description: "Implementation tasks for A-Share Deep Research Agent & Investment System"
---

# Tasks: A-Share Deep Research Agent

**Input**: Design documents from `/specs/001-ashare-deep-research/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Create project structure per implementation plan packages/ashare-research-agent/src/core/tools/
- [x] T002 Initialize package.json and build config
- [x] T003 [P] Remove unused coding tools (edit/patch) from src/core/tools/index.ts

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T004 Setup Python Bridge for AkShare in packages/ashare-research-agent/src/core/tools/financial-tool.ts
- [x] T005 [P] Implement Web Search Tool in packages/ashare-research-agent/src/core/tools/search-tool.ts
- [x] T006 [P] Create shared types for Research/Trading/Monitor/Token in packages/ashare-research-agent/src/types/agent-types.ts
- [x] T007 Configure specialized System Prompts in packages/ashare-research-agent/src/core/prompts.ts
- [x] T008 [P] Implement Token Counter hook in packages/ashare-research-agent/src/core/token/counter.ts
- [x] T009 [P] Implement Token Reporter (summary formatter) in packages/ashare-research-agent/src/core/token/reporter.ts

**Checkpoint**: Foundation ready — data tools, token counting, and types are in place

---

## Phase 3: User Story 1 — Industry Knowledge Initialization & Iteration (P0)

**Goal**: Establish the "Industry Knowledge Base" and the Research Agent's ability to use it.

**Independent Test**: Create `knowledge/construction.md` template; verify agent reads it as context.

### Tests for User Story 1 (TDD) ⚠️

- [x] T010 [P] [US1] Unit test for Knowledge Manager read/write in tests/unit/knowledge-manager.test.ts
- [x] T011 [P] [US1] Unit test for Industry template creation in tests/unit/industry-template.test.ts

### Implementation for User Story 1

- [x] T012 [P] [US1] Create Industry Knowledge Manager in src/core/research/industry/knowledge-manager.ts
- [x] T013 [P] [US1] Implement "read industry markdown" logic in src/core/research/industry/knowledge-manager.ts
- [x] T014 [US1] Implement "propose industry update" (PR queue) in src/core/research/industry/knowledge-manager.ts
- [x] T015 [US1] Integration: Agent loads industry context before analysis (wiring in src/core/sdk.ts)

**Checkpoint**: Industry Knowledge Base readable and updatable

---

## Phase 4: User Story 2 — Corporate Research with DCF Mapping (P1)

**Goal**: Transform qualitative business info into quantitative DCF parameters following Deep Research protocol.

**Independent Test**: Research 601668 and produce a valid report + valuation JSON.

### Tests for User Story 2 (TDD) ⚠️

- [ ] T016 [P] [US2] Unit test for DCF model calculations in tests/unit/dcf-model.test.ts
- [ ] T017 [P] [US2] Unit test for Business->DCF mapper output schema in tests/unit/dcf-mapper.test.ts

### Implementation for User Story 2

- [ ] T018 [P] [US2] Define DCF Logic & Schema in src/core/research/dcf/dcf-model.ts
- [ ] T019 [P] [US2] Implement "Map Business to DCF" Logic (LLM Chain) in src/core/research/dcf/mapper.ts
- [ ] T020 [US2] Create Research Report Generator (Markdown, aligned with Deep Research Phase 5 structure) in src/core/research/reporter.ts
- [ ] T021 [US2] Integration: Full Research Loop (Search -> Collect -> Map -> Valuation -> Report) in src/core/research/runner.ts

**Checkpoint**: Single-stock research pipeline produces complete report + valuation

---

## Phase 5: User Story 3 — Concurrent Batch Research (P1)

**Goal**: Support parallel research of multiple companies with concurrency control.

**Independent Test**: Batch research 601668+601186 concurrently; verify both reports complete and token usage is tracked per-company.

### Tests for User Story 3 (TDD) ⚠️

- [ ] T022 [P] [US3] Unit test for Semaphore/concurrency limiter in tests/unit/semaphore.test.ts
- [ ] T023 [P] [US3] Unit test for BatchOrchestrator task dispatch in tests/unit/batch-orchestrator.test.ts

### Implementation for User Story 3

- [ ] T024 [P] [US3] Implement Semaphore (concurrency limiter) in src/core/research/batch.ts
- [ ] T025 [US3] Implement BatchOrchestrator (snapshot industry KB, dispatch workers, collect results) in src/core/research/batch.ts
- [ ] T026 [US3] Implement post-batch merge (aggregate Industry PRs, generate comparison table) in src/core/research/batch.ts
- [ ] T027 [US3] Wire batch mode into CLI in src/cli/research.ts

**Checkpoint**: `research --tickers 601668,601186 --concurrency 2` produces 2 reports concurrently

---

## Phase 6: User Story 4 — Token Usage Tracking & Cost Transparency (P1)

**Goal**: Instrument all LLM calls with token counting; output summary at task end.

**Independent Test**: Run a single research; verify token summary prints correct counts.

### Tests for User Story 4 (TDD) ⚠️

- [ ] T028 [P] [US4] Unit test for TokenCounter accumulation logic in tests/unit/token-counter.test.ts
- [ ] T029 [P] [US4] Unit test for TokenReporter formatting in tests/unit/token-reporter.test.ts

### Implementation for User Story 4

- [ ] T030 [US4] Integrate TokenCounter into LLM interface (hook into pi-ai calls) in src/core/token/counter.ts
- [ ] T031 [US4] Implement per-task and per-batch aggregation in src/core/token/counter.ts
- [ ] T032 [US4] Implement budget enforcement (graceful stop on budget exceeded) in src/core/token/counter.ts
- [ ] T033 [US4] Wire token summary output into CLI (print after each task/batch) in src/cli/research.ts

**Checkpoint**: Every research task ends with a clear token usage summary

---

## Phase 7: User Story 5 — Risk-Based Event Monitoring (P2)

**Goal**: Monitor specific risk events identified in research reports.

**Independent Test**: Parse a report's Risk Monitoring Plan; verify monitoring tasks are created.

### Tests for User Story 5 (TDD) ⚠️

- [ ] T034 [P] [US5] Unit test for Risk Plan parser in tests/unit/monitor-parser.test.ts

### Implementation for User Story 5

- [ ] T035 [P] [US5] Define Monitoring Task Schema in src/core/monitor/schema.ts
- [ ] T036 [P] [US5] Implement Task Parser (Report -> Task List) in src/core/monitor/parser.ts
- [ ] T037 [US5] Implement Event Monitor Loop (Cron/Polling) in src/core/monitor/scheduler.ts
- [ ] T038 [P] [US5] Implement specific data fetchers (Commodity/News) for monitoring in src/core/monitor/fetchers.ts

**Checkpoint**: Monitor parses reports and checks risk conditions on schedule

---

## Phase 8: User Story 6 — Trading Decision & Simulation (P3)

**Goal**: Simulate trading based on Intrinsic Value/Price divergence.

**Independent Test**: Load a valuation JSON; simulate Buy/Sell decision against mock price.

### Tests for User Story 6 (TDD) ⚠️

- [ ] T039 [P] [US6] Unit test for Trading Strategy logic in tests/unit/trading-strategy.test.ts

### Implementation for User Story 6

- [ ] T040 [P] [US6] Define Portfolio State Schema in src/core/trading/schema.ts
- [ ] T041 [P] [US6] Implement Trading Decision Logic (Intrinsic vs Market) in src/core/trading/strategy.ts
- [ ] T042 [US6] Implement Portfolio Manager (Buy/Sell execution) in src/core/trading/portfolio.ts
- [ ] T043 [US6] Create simulation runner in src/cli/trade.ts

**Checkpoint**: Paper trading simulation runs against research outputs

---

## Phase 9: E2E Test Cases & Polish

**Purpose**: Validate the full system with real test cases; cross-cutting improvements.

- [ ] T044 [P] E2E test: 中国建筑 (601668) single research in tests/e2e/601668-research.test.ts
- [ ] T045 [P] E2E test: 中国铁建 (601186) single research in tests/e2e/601186-research.test.ts
- [ ] T046 E2E test: Concurrent batch (601668 + 601186) in tests/e2e/batch-research.test.ts
- [ ] T047 [P] Documentation updates in specs/001-ashare-deep-research/quickstart.md
- [ ] T048 Code cleanup and refactoring
- [ ] T049 Run quickstart.md validation

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — ✅ Complete
- **Foundational (Phase 2)**: Depends on Phase 1. BLOCKS all user stories.
  - T008/T009 (Token Counter) can be built in parallel with T004/T005 (Data Tools)
- **US1 (Industry, Phase 3)**: Depends on Phase 2 completion.
- **US2 (Corporate, Phase 4)**: Depends on US1 (needs Industry Context).
- **US3 (Batch, Phase 5)**: Depends on US2 (needs single research as building block).
- **US4 (Token, Phase 6)**: Can start after Phase 2, but full integration needs US2/US3.
- **US5 (Monitor, Phase 7)**: Depends on US2 (needs Research Report as input).
- **US6 (Trading, Phase 8)**: Depends on US2 (needs Valuation Data as input).
- **E2E (Phase 9)**: Depends on US2 + US3 + US4.

### Parallel Opportunities

```text
Phase 2 (all [P] tasks can run in parallel):
  T004 (AkShare) ║ T005 (Search) ║ T006 (Types) ║ T008 (TokenCounter) ║ T009 (TokenReporter)

Phase 3 US1:
  T010 (test) ║ T011 (test)  →  T012 (KB Manager) ║ T013 (read)  →  T014 (update)  →  T015 (wire)

Phase 4 US2:
  T016 (test) ║ T017 (test)  →  T018 (DCF) ║ T019 (Mapper)  →  T020 (Reporter)  →  T021 (Runner)

Phase 5 US3 (after US2):
  T022 (test) ║ T023 (test)  →  T024 (Semaphore) ║ T025 (Orchestrator)  →  T026 (Merge)  →  T027 (CLI)

Phase 9 (after US3+US4):
  T044 (601668 E2E) ║ T045 (601186 E2E)  →  T046 (Batch E2E)
```

### Implementation Strategy

#### MVP First (Phases 1-4)
1. ✅ Phase 1: Setup
2. Phase 2: Foundation (T004-T009) — Get data + token counting working
3. Phase 3: US1 — Industry Knowledge Base
4. Phase 4: US2 — Single-stock research (中国建筑 601668 as first target)
5. **STOP & VALIDATE**: Is the 601668 report useful?

#### Incremental Delivery
6. Phase 5: US3 — Concurrency (batch 601668 + 601186)
7. Phase 6: US4 — Token reporting polish
8. Phase 7-8: US5/US6 — Monitor + Trading (downstream consumers)
9. Phase 9: E2E validation with both test cases

---

## Notes

- [P] tasks = different files, no dependencies
- TDD enforced: Write tests FIRST, verify they FAIL, then implement
- Test cases use 中国建筑 (601668) and 中国铁建 (601186) as validation targets
- Token budget enforcement is a SHOULD (graceful degradation, not hard failure)
- Industry Knowledge writes use a queue to prevent concurrent write conflicts
