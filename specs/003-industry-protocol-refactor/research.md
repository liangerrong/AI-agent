# Research: Industry Protocol Refactor

**Feature**: Refactor Industry Research Protocol

## Decisions

### 1. Protocol Decoupling
**Decision**: Create a standalone `Industry Research.md` protocol that uses its own phase numbering (I-Phase 0, I-Phase 1, etc.) and does not reference "Deep Research Phase X".
**Rationale**: Prevents LLM confusion. The current implementation relies on `Deep Research.md` as context, which introduces company-specific instructions (e.g. "Phase 3: Iterative Search for Company X") into the industry research system prompt. This causes prompt leakage and hallucination.
**Alternatives**:
- *Keep Shared Protocol*: Too complex to manage conditional logic in prompts.
- *Hardcoded Steps*: Less flexible than markdown-driven protocol.

### 2. Task-Driven Execution
**Decision**: Adopt `PhaseManager` (from `company.ts`) for `IndustryRunner`.
**Rationale**: Enables:
- Resumability (via `task.md` tracking).
- Structured outputs (one step at a time).
- Consistency with the rest of the SDK.
**Alternatives**:
- *Single-Shot Prompt*: Current implementation. Fast but prone to missing steps and outputting incomplete files.

### 3. Prompt Engineering Strategy
**Decision**: The industry context prompt will explicitly forbid referencing specific companies unless they are part of the "Representative Companies" list generated in I-Phase 0.
**Rationale**: To ensure the "Industry Parameter Template" is reusable for ANY company in that sector.

## Open Questions
- **Q**: How to handle the transition from Industry to Company?
- **A**: The `run-research.ts` CLI handles this. Industry runs first, produces artifacts. Company runs next, loading industry context.
