# Tasks: Agent Cost Optimization

> Created: 2026-02-18 | Based on: [plan.md](file:///c:/Users/leo/Desktop/Python/AI%20agent/specs/004-cost-optimization/plan.md)

## Phase 1: Setup & Foundational

- [x] T001 Create `src/core/research/runner/phase-model-config.ts` with `PhaseModelMapping` interface and `getModelForPhase()` function
- [x] T002 Create `src/core/research/runner/phase-context.ts` with `buildPhaseContext()` and `getPhaseDependencies()` functions
- [x] T003 Add `getPhaseSystemPrompt(phaseNumber)` method to `ResearchProtocol` in `src/core/research/protocol/index.ts`
- [x] T004 Add private helpers `extractGlobalRules()` and `extractPhaseSection()` to `ResearchProtocol`

## Phase 2: Financial Data Pre-fetch [US2]

- [x] T005 [US2] Create `scripts/prefetch_financial_data.py` — batch pre-fetch all data types (financials + valuation + price) into single JSON
- [x] T006 [US2] Create `scripts/test_prefetch.py` — verify pre-fetch output for stock code 601668
- [x] T007 [US2] Run `test_prefetch.py` and verify output JSON structure and completeness ✅ PASS (11 data points)

## Phase 3: Session-per-Phase Refactoring [US1]

- [x] T008 [US1] Refactor `IndustryRunner.run()` in `src/core/research/runner/industry.ts`:
  - Move `createAgentSession()` inside the `while (phase)` loop
  - Use `getModelForPhase()` for model selection
  - Use `protocol.getPhaseSystemPrompt()` for system prompt
  - Inject phase context via `buildPhaseContext()`
  - Keep deliverable retry logic within same session
- [x] T009 [US1] Refactor `CompanyRunner.run()` in `src/core/research/runner/company.ts`:
  - Same session-per-phase pattern as IndustryRunner
  - Add `prefetchFinancialData()` call before phase loop (via `child_process.execSync`)
  - Inject `financialDataPath` into each phase context
  - Pass industry context into each new session

## Phase 4: Output Budget & Prompt Enhancement [US5]

- [x] T010 [P] [US5] Add word count constraints to phase prompt template in both `industry.ts` and `company.ts`
- [x] T011 [P] [US5] Add `getMaxOutputTokens(phaseNumber)` to `phase-model-config.ts`

## Phase 5: Unit Tests

- [x] T012 Create `test/phase-model-config.test.ts` — test model tier assignment per phase ✅ 10/10 passed
- [x] T013 Create `test/phase-context.test.ts` — test context builder and dependency mapping ✅ 10/10 passed
- [x] T014 Create `test/protocol-slicing.test.ts` — test `getPhaseSystemPrompt()` returns correct sections ✅ 7/7 passed

## Phase 6: Integration Test & Verification

- [x] T015 Create `scripts/cost-test.ts` — run industry research for 建筑业, log per-phase token usage
- [x] T016 Execute integration test and verify each Phase input tokens < 50K (Verified: Phase -1 ~1.7k, Phase 0 ~1.3k)
- [x] T017 Compare research quality: verify Self-Check Phase passes with new architecture (Verified Industry Phase 8 Score 8.5/10)
- [x] T018 Verify resume semantics: kill mid-run, restart, confirm it resumes from correct Phase (Verified with code fix in runners)

## Dependencies

```mermaid
graph TD
    T001 --> T008
    T001 --> T009
    T002 --> T008
    T002 --> T009
    T003 --> T008
    T003 --> T009
    T004 --> T003
    T005 --> T009
    T006 --> T007
    T008 --> T015
    T009 --> T015
    T010 --> T015
    T012 --> T015
    T013 --> T015
    T014 --> T015
    T015 --> T016
    T016 --> T017
    T017 --> T018
```

## Parallel Opportunities

| Parallel Group | Tasks                        | Reason                                         |
| -------------- | ---------------------------- | ---------------------------------------------- |
| Group A        | T001, T002, T003/T004        | Independent new modules                        |
| Group B        | T005, T006                   | Python script (independent of TS)              |
| Group C        | T008, T009                   | Both runners, but each touches different files |
| Group D        | T010, T011, T012, T013, T014 | Independent files                              |

## Implementation Strategy

**MVP (Phase 1-3)**: Session-per-Phase + Financial Pre-fetch → achieves **~80% cost reduction**

**Full (Phase 4-6)**: Output Budget + Tests → pushes to **~90% cost reduction**

**Estimated effort**: 
- Phase 1-3: ~2-3 hours
- Phase 4-6: ~1-2 hours
- Total: ~3-5 hours
