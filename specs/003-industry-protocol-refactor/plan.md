# Implementation Plan: Industry Protocol Refactor

**Branch**: `003-industry-protocol-refactor` | **Date**: 2026-02-18 | **Spec**: `/specs/003-industry-protocol-refactor/spec.md`
**Input**: Feature specification from `/specs/003-industry-protocol-refactor/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Refactor the Industry Research module to be standalone and task-driven.
1.  **Decouple Protocol**: Edit `Industry Research.md` to remove dependencies on `Deep Research.md` phases.
2.  **Task-Driven Runner**: Update `IndustryRunner.ts` to use `PhaseManager`, enabling resumable execution and progress tracking via `task.md`.
3.  **Fix Prompt Leak**: Ensure industry research uses only the industry protocol system prompt, preventing company-specific context leakage.

## Technical Context

**Language/Version**: TypeScript (Node.js)
**Primary Dependencies**: `@mariozechner/pi-agent-core` (PhaseManager, AgentSession), `fs/promises`
**Storage**: File system (Markdown/JSON artifacts)
**Testing**: `scripts/industry-test.ts` (End-to-End)
**Target Platform**: Local runtime (Windows/Linux/macOS)
**Project Type**: SDK/CLI Tool
**Performance Goals**: N/A (LLM latency dominant)
**Constraints**: Must work with existing `ResearchProtocol` parser.
**Scale/Scope**: Single industry run < 10 minutes.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **Library-First**: Logic resides in `IndustryRunner` class, not ad-hoc scripts.
- [x] **CLI Interface**: Exposed via `run-research.ts` (already created, will be updated if needed).
- [x] **Test-First**: `industry-test.ts` exists and acts as the integration test.
- [x] **Integration Testing**: End-to-end flow verified.
- [x] **Observability**: Uses `console.log` for process tracking (aligned with current pattern).

## Project Structure

### Documentation (this feature)

```text
specs/003-industry-protocol-refactor/
├── plan.md              # This file
├── research.md          # Design decisions
├── data-model.md        # N/A (Pipeline logic)
├── quickstart.md        # Usage guide
├── contracts/           # N/A
└── tasks.md             # Execution tasks
```

### Source Code (repository root)

```text
packages/ashare-research-agent/
├── src/
│   ├── core/
│   │   ├── research/
│   │   │   ├── protocol/
│   │   │   │   └── index.ts    # Protocol parsing (existing)
│   │   │   ├── runner/
│   │   │   │   ├── industry.ts # [MODIFY]
│   │   │   │   └── company.ts  # (Reference)
├── scripts/
│   ├── industry-test.ts        # [MODIFY] Verification script
│   └── run-research.ts         # [MODIFY] CLI entry point implications
├── Industry Research.md        # [MODIFY] The protocol itself
```

**Structure Decision**: Modify existing files in-place to support the new architecture. No new top-level directories needed.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
| --------- | ---------- | ------------------------------------ |
| N/A       |            |                                      |
