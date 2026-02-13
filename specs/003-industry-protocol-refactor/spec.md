# Feature Specification: Refactor Industry Research Protocol

**Feature Branch**: `003-industry-protocol-refactor`  
**Created**: 2026-02-18  
**Status**: Draft  
**Input**: User description: "Industry research prompt modification (decouple from Deep Research context, adapt). Need task function to force agent to follow instructions. Fix prompt leak."

## User Scenarios & Testing

### User Story 1 - Standalone Industry Research (Priority: P1)

As a researcher, I want to run an industry research task that is completely independent of any specific company research context, so that the resulting "Industry Parameter Template" is unbiased and reusable.

**Why this priority**: Core request. The current implementation leaks company names into the industry research prompt, which biases the output and violates the "shared knowledge" design pattern.

**Independent Test**: Run `npx tsx scripts/run-research.ts --industry "Semiconductors"` (without tickers). Verify `_industry_Semiconductors` folder is created with a `task.md` and `00_industry_scope.md` that mentions general sector trends, not specific companies.

**Acceptance Scenarios**:

1. **Given** a new industry "AI Infrastructure", **When** I run the research command, **Then** the system loads `Industry Research.md` as the ONLY system prompt (no `Deep Research.md` contamination).
2. **Given** the execution log, **When** I inspect the prompts sent to the LLM, **Then** I see no mention of specific company tickers (unless I explicitly provided them as "examples" in the config, but even then they should be minimization).

---

### User Story 2 - Task-Driven Phase Execution (Priority: P1)

As a developer, I want the Industry Runner to execute via a strict `PhaseManager` loop (like Company Runner), so that I can track progress, resume interrupted runs, and ensure all protocol steps are completed.

**Why this priority**: Currently `IndustryRunner` is a "fire-and-forget" single prompt. This is fragile and doesn't support the complex multi-step reasoning required by the protocol.

**Independent Test**: interrupt the script halfway. Run it again. It should say "Resuming from Phase X".

**Acceptance Scenarios**:

1. **Given** an industry research in progress, **When** it completes Phase 0, **Then** `task.md` updates Phase 0 to `[x]`.
2. **Given** a crash during Phase 2, **When** I restart the run, **Then** it skips Phase 0/1 (already `[x]`) and resumes Phase 2.

---

### User Story 3 - Protocol Decoupling (Priority: P2)

As a prompt engineer, I want `Industry Research.md` to be a self-contained document that defines its own phases, deliverables, and Q&A steps, without referring to "Deep Research Phase X", so that the agent isn't confused by missing context.

**Why this priority**: The agent is hallucinating or getting confused because the current prompts mix two different protocols.

**Independent Test**: Read `Industry Research.md`. It should be coherent if read in isolation.

**Acceptance Scenarios**:

1. **Given** the `Industry Research.md` file, **When** I search for "Deep Research", **Then** I find no valid structural dependencies (references for context are okay, but not "See Phase 3 of Deep Research").

## Requirements

### Functional Requirements

- **FR-001**: `IndustryRunner` MUST use `PhaseManager` to orchestrate execution.
- **FR-002**: `Industry Research.md` MUST be refactored to conform to the `ResearchProtocol` parsing format (e.g., `# Phase X: ...`).
- **FR-003**: `IndustryRunner` MUST support `task.md` generation and status updates.
- **FR-004**: `IndustryRunner` MUST NOT inject company-specific context into the industry research system prompt.
- **FR-005**: The system MUST produce a valid `03_dcf_parameters.md` template at the end of the industry run.

### Key Entities

- **IndustryContext**: Content independent of specific companies.
- **ProtocolPhase**: Standardized independent of "Deep Research" numbering.

## Success Criteria

### Measurable Outcomes

- **SC-001**: `scripts/industry-test.ts` runs to completion without manual intervention.
- **SC-002**: `task.md` in the industry folder shows 100% completion (all phases `[x]`).
- **SC-003**: Generated `00_industry_overview.md` does not mention "China State Construction" if the prompt was just "Construction Industry".
