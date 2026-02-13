# Tasks: Deep Research Protocol Enhancement — SDK-Driven Industry & Company Research

**Input**: Design documents from `/specs/002-research-protocol-enhance/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/cli.yaml ✅, quickstart.md ✅

**Tests**: Mandatory per TDD approach. Tests are written FIRST and must FAIL before implementation.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Include exact file paths in descriptions

## Path Conventions

> **Monorepo Root**: All paths below are relative to `temp_pi_mono/` (absolute: `c:\Users\leo\Desktop\Python\AI agent\temp_pi_mono\`).
> **Note**: `implementation_plan.md` refers to `/RESEARCH/*/implementation_plan.md` (research execution plan produced at runtime), NOT `specs/*/plan.md` (design planning document).

- **Monorepo package**: `packages/ashare-research-agent/src/core/research/` (new modules)
- **Scripts**: `scripts/` (CLI entry point)
- **Tests**: `packages/ashare-research-agent/test/` (vitest, following existing project convention)
- **Protocols**: Protocol markdown files (`Deep Research.md`, `Industry Research.md`) as source input

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the new module directories and install dependencies needed by all user stories.

- [x] T001 Create directory structure: `packages/ashare-research-agent/src/core/research/protocol/`, `packages/ashare-research-agent/src/core/research/output/`, `packages/ashare-research-agent/src/core/research/runner/`
- [x] T002 [P] Add `zod` and `fs-extra` dependencies to `packages/ashare-research-agent/package.json` (verify existing `@types/fs-extra` devDep)
- [x] T003 [P] Create shared TypeScript types barrel file at `packages/ashare-research-agent/src/core/research/types.ts` with core interfaces: `ResearchIntensity`, `PhaseStatus`, `ResearchConfig`, `ResearchResult`
- [x] T004 [P] Create test directory structure: `packages/ashare-research-agent/test/unit/protocol/`, `packages/ashare-research-agent/test/unit/output/`, `packages/ashare-research-agent/test/unit/runner/`, `packages/ashare-research-agent/test/integration/`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [x] T005 Create `ResearchProtocol` class (protocol loader & types) at `packages/ashare-research-agent/src/core/research/protocol/index.ts` — loads `Deep Research.md` / `Industry Research.md` from disk, exposes `getSystemPrompt()`, `getPhases()`, `getIntensityGates(intensity)` methods
- [x] T006 [P] Define Zod schemas for all data models — **append to** `packages/ashare-research-agent/src/core/research/types.ts` (created in T003): `TaskFileSchema`, `DCFParamsSchema`, `QACheckSchema`, `IndustryPRSchema` (based on `data-model.md`). Note: T003 creates the interfaces; T006 adds runtime validation schemas in the same file.
- [x] T007 [P] Create test fixtures directory `packages/ashare-research-agent/test/fixtures/research/` with sample `Deep Research.md` (minimal), sample `Industry Research.md` (minimal), and sample output files for testing. Note: existing `test/fixtures/` already exists; use a `research/` subdirectory to avoid conflict.
- [x] T008 Write unit test for `ResearchProtocol` at `packages/ashare-research-agent/test/unit/protocol/index.test.ts` — verify protocol loading, system prompt generation, phase extraction

**Checkpoint**: Foundation ready — protocol engine can load MD files and validate data schemas. User story implementation can now begin.

---

## Phase 3: User Story 1 — Research Initialization with Task/Plan File Creation (Priority: P1) 🎯 MVP

**Goal**: When the system starts a research (industry or company), it **first** creates structured `task.md` and `implementation_plan.md` before any research phase, making the workflow traceable and resumable.

**Independent Test**: Run `npx tsx scripts/research.ts --ticker 601668 --init-only` → verify `RESEARCH/中国建筑_601668/task.md` and `implementation_plan.md` exist with correct structure.

### Tests for User Story 1 (MANDATORY) ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T009 [P] [US1] Unit test for `TaskFileManager` at `packages/ashare-research-agent/test/unit/protocol/task-file.test.ts` — test `create()` generates correct Phase checklist, `updateStatus()` transitions `[ ]` → `[/]` → `[x]`, `parseCurrentState()` reads existing file and identifies incomplete phases
- [x] T010 [P] [US1] Unit test for `PlanFileManager` at `packages/ashare-research-agent/test/unit/protocol/plan-file.test.ts` — test `create()` generates plan with scope, hypotheses template, sub-question skeleton, expected outputs
- [x] T011 [P] [US1] Unit test for `PhaseManager` at `packages/ashare-research-agent/test/unit/protocol/phase-manager.test.ts` — test state machine transitions: Init → Phase0 → ... → Phase7 → SelfCheck. Must include: (a) resume from partial state — a Phase with `[/]` status should be re-executed from scratch, resume starts at next `[ ]` after last `[x]`; (b) skip phases per intensity — verify Quick/Standard/Deep/Exhaustive each produce the correct mandatory Phase subset

### Implementation for User Story 1

- [x] T012 [US1] Implement `TaskFileManager` at `packages/ashare-research-agent/src/core/research/protocol/task-file.ts` — methods: `create(projectName, protocol)`, `updatePhaseStatus(phase, status)`, `parseCurrentState()`, `getNextIncompletePhase()`. Generates markdown checklist from protocol phases. Supports tri-state checkboxes (`[ ]`, `[/]`, `[x]`)
- [x] T013 [US1] Implement `PlanFileManager` at `packages/ashare-research-agent/src/core/research/protocol/plan-file.ts` — methods: `create(projectName, config)`, `getPlan()`. Generates implementation_plan.md with: research contract, scope, intensity, hypotheses template, sub-question skeleton, expected files list
- [x] T014 [US1] Implement `PhaseManager` (state machine) at `packages/ashare-research-agent/src/core/research/protocol/phase-manager.ts` — orchestrates Phase lifecycle: reads task.md state on startup, determines current phase, calls `TaskFileManager.updatePhaseStatus()` on transitions. Resume semantics: resume starts from the next `[ ]` Phase after the last `[x]` Phase; a `[/]` (in-progress) Phase is re-executed from scratch. Intensity gates: `getIntensityGates(intensity)` returns the set of mandatory Phases for Quick/Standard/Deep/Exhaustive levels
- [x] T015 [US1] Run US1 tests and verify all pass: `npx vitest run test/unit/protocol/`

**Checkpoint**: At this point, the system can create task.md and implementation_plan.md, track phase progress, and resume from interruptions. User Story 1 is fully functional and testable independently.

---

## Phase 4: User Story 4 — Completion Self-Check After Delivery (Priority: P1)

**Goal**: After Phase 7 delivery, the system automatically runs a self-check verifying all research contract objectives, hypotheses, and mandatory deliverables.

**Independent Test**: Given a mock `/RESEARCH/` directory with deliberately missing files → run QA check → verify `qa_completion_check.md` correctly reports FAIL items.

**Why US4 before US2/US3**: The QA checker is a standalone module with no dependency on industry/concurrency logic. It complements US1 (task tracking) and together they form the bookend (Phase -1 + Phase 8) of the protocol.

### Tests for User Story 4 (MANDATORY) ⚠️

- [x] T016 [P] [US4] Unit test for `QAChecker` at `packages/ashare-research-agent/test/unit/protocol/qa-check.test.ts` — test verification of: (a) all sub-questions have evidence, (b) all hypotheses have updated probabilities, (c) all mandatory files exist with non-trivial content (>100 bytes), (d) `[ticker]_dcf_params.json` is valid JSON and passes Zod schema. Must include: (e) test with deliberately incomplete directory to verify FAIL detection, (f) test four intensity levels (Quick/Standard/Deep/Exhaustive) produce different mandatory file lists — Quick should require fewer files than Exhaustive

### Implementation for User Story 4

- [x] T017 [US4] Implement `QAChecker` at `packages/ashare-research-agent/src/core/research/protocol/qa-check.ts` — methods: `runCheck(projectDir, intensity)`, `generateReport(results)`. Reads task.md to know expected deliverables, scans directory for mandatory files, validates DCF JSON against Zod schema, outputs `09_qa/qa_completion_check.md` with per-item PASS/FAIL table and overall verdict
- [x] T018 [US4] Run US4 tests and verify all pass: `npx vitest run test/unit/protocol/qa-check.test.ts`

**Checkpoint**: Phase -1 (Init, US1) and Phase 8 (Self-Check, US4) bookends are complete. The system can create tracking files and verify completion.

---

## Phase 5: User Story 2 — Industry Research Produces Shared Knowledge & DCF Parameters (Priority: P1)

**Goal**: Following `Industry Research.md`, the system researches an industry to produce a shared parameter template (including DCF anchors), which concurrent company research can reference via RAG.

**Independent Test**: Run `npx tsx scripts/research.ts --industry "建筑"` → verify `RESEARCH/_industry_建筑/03_dcf_parameters.md` exists with WACC, growth, margin anchors and confidence levels.

### Tests for User Story 2 (MANDATORY) ⚠️

- [x] T019 [P] [US2] Unit test for `DCFParamsGenerator` at `packages/ashare-research-agent/test/unit/output/dcf-params.test.ts` — test dual output generation: JSON file passes `DCFParamsSchema` validation, MD file contains all required sections (WACC components, growth scenarios, margins, terminal value, metadata)
- [x] T020 [P] [US2] Unit test for `IndustryRunner` at `packages/ashare-research-agent/test/unit/runner/industry.test.ts` — test: creates `_industry_[name]/` directory, injects Industry Research.md as system prompt, produces shared DCF template with confidence levels

### Implementation for User Story 2

- [x] T021 [US2] Implement `DCFParamsGenerator` at `packages/ashare-research-agent/src/core/research/output/dcf-params.ts` — methods: `generateJSON(params)` (validates against `DCFParamsSchema`, writes `[ticker]_dcf_params.json`), `generateMarkdown(params)` (writes `dcf_parameters.md` with human-readable tables), `generateBoth(params, outputDir)`. Handles industry-level (template with confidence) and company-level (populated values) variants
- [x] T022 [US2] Implement `IndustryRunner` at `packages/ashare-research-agent/src/core/research/runner/industry.ts` — methods: `run(industryName, config)`. Creates `_industry_[name]/` directory, loads `Industry Research.md` as system prompt via `createAgentSession`, integrates `PhaseManager` for task tracking, produces `03_dcf_parameters.md` with WACC/growth/margin anchors. Returns `IndustryContext` object for downstream company sessions
- [x] T023 [US2] Run US2 tests and verify all pass: `npx vitest run test/unit/output/dcf-params.test.ts test/unit/runner/industry.test.ts`

**Checkpoint**: Industry research can run independently and produce shared DCF templates. US2 is fully functional.

---

## Phase 6: User Story 3 — Concurrent Company Research with Pull Request Logic (Priority: P1)

**Goal**: After industry research, the system launches concurrent company research. Each company follows Deep Research protocol, outputs DCF dual files, and can propose PRs to update the industry knowledge base.

**Independent Test**: Run `npx tsx scripts/research.ts --industry "建筑" --tickers "601668,601186" --concurrency 2` → verify two company directories created concurrently with DCF outputs and PR queue.

**Dependencies**: US2 (IndustryRunner for shared context), US1 (PhaseManager for task tracking), US4 (QAChecker for post-delivery verification)

### Tests for User Story 3 (MANDATORY) ⚠️

- [x] T024 [P] [US3] Unit test for `PRManager` at `packages/ashare-research-agent/test/unit/output/pr-manager.test.ts` — test: `proposePR()` writes JSON to `_pr_queue/`, `processPRs()` auto-merges new keys, flags existing key modifications for human review, handles conflicting PRs from concurrent sessions
- [x] T025 [P] [US3] Unit test for `CompanyRunner` at `packages/ashare-research-agent/test/unit/runner/company.test.ts` — test: creates company directory `[company]_[ticker]/`, injects Deep Research.md as system prompt, injects industry context via first-turn RAG message, produces DCF dual output, calls QAChecker on completion
- [x] T026 [P] [US3] Unit test for `BatchCoordinator` at `packages/ashare-research-agent/test/unit/runner/batch.test.ts` — test: runs N company sessions with configurable concurrency limit, uses `Promise.allSettled` for error isolation, aggregates results. **Fault-injection scenarios (FR-011)**: (a) mock one CompanyRunner to throw an Error — verify other runners complete normally and aggregated result contains `failed` status for that ticker only; (b) mock one CompanyRunner to reject with timeout — verify BatchCoordinator does not hang and remaining tasks finish

### Implementation for User Story 3

- [x] T027 [US3] Implement `PRManager` at `packages/ashare-research-agent/src/core/research/output/pr-manager.ts` — methods: `proposePR(authorTicker, changes)` (writes `_pr_queue/[uuid].json`), `processPRs(industryDir)` (reads queue, auto-merges new data points, flags modifications to existing parameters), `resolveConflict(pr)`. Implements tiered approval per spec: new keys auto-merge, existing key changes need human confirmation
- [x] T028 [US3] Implement `CompanyRunner` at `packages/ashare-research-agent/src/core/research/runner/company.ts` — methods: `run(ticker, industryContext, config)`. Creates `/RESEARCH/[company]_[ticker]/` directory, initializes TaskFileManager + PlanFileManager (Phase -1), loads `Deep Research.md` as system prompt via `createAgentSession`, injects industry template as first-turn RAG message, drives Phase 0–7, calls `DCFParamsGenerator.generateBoth()`, calls `QAChecker.runCheck()` (Phase 8), supports proposing PRs via `PRManager`
- [x] T029 [US3] Implement `BatchCoordinator` at `packages/ashare-research-agent/src/core/research/runner/batch.ts` — methods: `runBatch(tickers, industryContext, config)`. Accepts ticker list and concurrency limit, creates a semaphore/p-limit pool, launches `CompanyRunner.run()` per ticker via `Promise.allSettled`, aggregates results with per-ticker status (complete/partial/failed), processes PR queue after all sessions finish
- [x] T030 [US3] Run US3 tests and verify all pass: `npx vitest run test/unit/output/pr-manager.test.ts test/unit/runner/company.test.ts test/unit/runner/batch.test.ts`

**Checkpoint**: Full pipeline (Industry → Concurrent Companies → PR merge) is functional. All 4 user stories work independently.

---

## Phase 7: CLI Integration & End-to-End

**Purpose**: Wire all modules into the CLI entry point and validate the complete workflow.

- [ ] T031 Create CLI entry point at `scripts/run-research.ts` — parse CLI args (`--ticker`, `--industry`, `--intensity`, `--concurrency`, `--init-only`, `--check-completion`), dispatch to appropriate runner (IndustryRunner, CompanyRunner, BatchCoordinator, QAChecker), return `ResearchResult` per contracts/cli.yaml schema
- [ ] T032 [P] Create barrel export at `packages/ashare-research-agent/src/core/research/index.ts` — re-export all public APIs: `ResearchProtocol`, `TaskFileManager`, `PlanFileManager`, `PhaseManager`, `QAChecker`, `DCFParamsGenerator`, `PRManager`, `CompanyRunner`, `IndustryRunner`, `BatchCoordinator`
- [ ] T033 Write integration test at `packages/ashare-research-agent/test/integration/research-pipeline.test.ts` — end-to-end test: init-only mode creates files, single company run produces full deliverable tree, verify QA check runs automatically, verify DCF JSON is valid. **FR-013 (Structured Storage) validation**: assert output directory matches `/RESEARCH/[project_name]/` convention, verify all mandatory subdirectories and files exist per the expected deliverable tree structure
- [ ] T034 Run full test suite: `npx vitest run`

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories.

- [ ] T035 [P] Add structured logging throughout all modules using existing logger patterns — log phase transitions, session creation, PR proposals, QA results with low-cardinality message strings
- [ ] T036 [P] Add graceful error handling for token budget exceeded — detect `[INCOMPLETE]` markers, write partial output with clear status, update task.md with `[INCOMPLETE]` flag
- [ ] T037 [P] Handle edge case: company research starts without industry context — emit warning log, optionally run lightweight industry init per spec edge cases
- [ ] T038 [P] Documentation update: update `packages/ashare-research-agent/docs/sdk-usage.md` with new research pipeline API usage
- [ ] T039 Validate quickstart.md scenarios end-to-end: run all 4 quickstart commands from `specs/002-research-protocol-enhance/quickstart.md` and verify expected outputs
- [ ] T040 Code cleanup: ensure consistent naming, remove unused imports, verify all barrel exports

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion — BLOCKS all user stories
- **US1 (Phase 3)**: Depends on Foundational — no dependencies on other stories
- **US4 (Phase 4)**: Depends on Foundational — uses Zod schemas from Phase 2, independent of US2/US3
- **US2 (Phase 5)**: Depends on Foundational — independent of US1/US4 structurally, but benefits from PhaseManager (US1)
- **US3 (Phase 6)**: Depends on US1 (PhaseManager), US2 (IndustryRunner), US4 (QAChecker) — the integration story
- **CLI Integration (Phase 7)**: Depends on all user stories being complete
- **Polish (Phase 8)**: Depends on CLI integration being complete

### User Story Dependencies

```
Phase 1 (Setup) ──► Phase 2 (Foundation) ──┬──► US1 (Init) ──────────────────┐
                                            ├──► US4 (Self-Check) ────────────┤
                                            └──► US2 (Industry) ─────────────┤
                                                                              ▼
                                                               US3 (Concurrent + PR)
                                                                              │
                                                                              ▼
                                                               Phase 7 (CLI + E2E)
                                                                              │
                                                                              ▼
                                                               Phase 8 (Polish)
```

### Within Each User Story

- Tests MUST be written and FAIL before implementation
- Types/schemas before implementation modules
- Core logic before integration
- Story complete → run story-specific tests → checkpoint

### Parallel Opportunities

- **Phase 1**: T002, T003, T004 can all run in parallel
- **Phase 2**: T006, T007 can run in parallel; T005 and T008 are sequential (T008 tests T005)
- **Phase 3 (US1)**: T009, T010, T011 tests can run in parallel; T012, T013 can run in parallel
- **Phase 4 (US4)**: T016 test runs first, then T017
- **Phase 5 (US2)**: T019, T020 tests can run in parallel; T021 before T022
- **Phase 6 (US3)**: T024, T025, T026 tests can run in parallel; T027, T028 partially parallel (different files), T029 depends on T028

---

## Parallel Example: User Story 1

```bash
# Launch all US1 tests in parallel (TDD: write tests first):
Task T009: "Unit test for TaskFileManager"
Task T010: "Unit test for PlanFileManager"
Task T011: "Unit test for PhaseManager"

# After tests written and failing, launch implementation:
Task T012: "Implement TaskFileManager"   # can parallel with T013
Task T013: "Implement PlanFileManager"   # can parallel with T012
Task T014: "Implement PhaseManager"      # depends on T012 (reads task.md)
```

## Parallel Example: User Story 3

```bash
# Launch all US3 tests in parallel:
Task T024: "Unit test for PRManager"
Task T025: "Unit test for CompanyRunner"
Task T026: "Unit test for BatchCoordinator"

# After tests written, implementation (partially parallel):
Task T027: "Implement PRManager"         # independent file
Task T028: "Implement CompanyRunner"     # partially parallel with T027
Task T029: "Implement BatchCoordinator"  # depends on T028
```

---

## Implementation Strategy

### MVP First (US1 + US4 = Protocol Bookends)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL — blocks all stories)
3. Complete Phase 3: US1 (Init) — creates task.md + plan.md
4. Complete Phase 4: US4 (Self-Check) — QA verification
5. **STOP and VALIDATE**: Test init-only mode and self-check independently
6. This MVP already delivers the core value: structured, trackable, verifiable research

### Incremental Delivery

1. Setup + Foundational → Foundation ready
2. US1 (Init) → Test independently → Checkpoint (Phase -1 works)
3. US4 (Self-Check) → Test independently → Checkpoint (Phase 8 works)
4. US2 (Industry) → Test independently → Checkpoint (Industry pipeline works)
5. US3 (Concurrent + PR) → Test independently → Checkpoint (Full pipeline works)
6. CLI Integration → End-to-end validation → Delivery ready
7. Polish → Production quality

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Verify tests fail before implementing (TDD)
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- US4 is placed before US2/US3 because QAChecker is a standalone module with no dependency on industry/concurrency; it pairs with US1 to form the protocol bookends
- All file paths are relative to monorepo root (`temp_pi_mono/`), absolute: `c:\Users\leo\Desktop\Python\AI agent\temp_pi_mono\`
- Test directory is `test/` (not `tests/`) per existing project convention
