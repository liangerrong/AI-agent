# Implementation Plan: Deep Research Protocol Implementation

**Branch**: `002-research-protocol-enhance` | **Date**: 2026-02-17 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/002-research-protocol-enhance/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Implement an SDK-driven, high-concurrency research pipeline that adheres to the `Deep Research.md` protocol. Key components include:
1. **Protocol Engine**: Parses MD protocols into actionable Phases and System Prompts.
2. **Phase Management**: Handles Initialization (task.md/plan.md creation) and Completion Check (QA).
3. **Structured Output**: Generates DCF parameters in dual JSON/MD format.
4. **Industry Integration**: Supports Industry-first research and structured PRs from company research.

## Technical Context

**Language/Version**: TypeScript / Node.js 18+  
**Primary Dependencies**: `fs-extra` (file ops), `zod` (schema validation), `@mariozechner/pi-ai` (SDK)  
**Storage**: Markdown files in `/RESEARCH/` directory structure.  
**Testing**: `vitest` for unit tests, end-to-end SDK script runs.  
**Target Platform**: Local execution (Windows/Linux/Mac).
**Project Type**: CLI Tool / SDK Library.  
**Performance Goals**: Concurrent research of 3-5 companies without memory leaks; robust error handling.  
**Constraints**: Must work with existing `pi-ai` SDK patterns (Session, Agent).  
**Scale/Scope**: Single user, local filesystem, potentially long-running (hours).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

[Gates passed - standard feature implementation]

## Project Structure

### Documentation (this feature)

```text
specs/002-research-protocol-enhance/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   └── cli.yaml
└── tasks.md             # Phase 2 output
```

### Source Code (repository root)

```text
packages/ashare-research-agent/src/core/research/
├── protocol/            # [NEW] Protocol engine
│   ├── index.ts         # Loader & Types
│   ├── phase-manager.ts # State machine
│   ├── task-file.ts     # task.md ops
│   ├── plan-file.ts     # implementation_plan.md ops
│   └── qa-check.ts      # Completion verification
├── output/              # [NEW] Structured outputs
│   ├── dcf-params.ts    # DCF JSON/MD generator
│   └── pr-manager.ts    # Industry PR logic
└── runner/              # [NEW] Execution logic
    ├── company.ts       # Company research runner
    ├── industry.ts      # Industry research runner
    └── batch.ts         # Concurrent batch coordinator

scripts/
└── run-research.ts      # [UPDATE] CLI entry point
```

**Structure Decision**: Modularize research logic into `src/core/research/{protocol,output,runner}` to separate concerns (Protocol definition vs Output formatting vs Execution control).

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation            | Why Needed                                 | Simpler Alternative Rejected Because               |
| -------------------- | ------------------------------------------ | -------------------------------------------------- |
| New module structure | Protocol logic is complex state management | Putting everything in one script is unmaintainable |
