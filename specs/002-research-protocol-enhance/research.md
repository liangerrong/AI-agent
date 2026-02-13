# Research: Deep Research Protocol Implementation

## Decisions

### 1. Protocol Injection Strategy
- **Decision**: Inject full `Deep Research.md` / `Industry Research.md` content as System Prompt.
- **Rationale**: 
  - `createAgentSession` supports large system prompts.
  - Keeps the "protocol" definition centralized in markdown files, easy to edit/version.
  - Avoids complex state machine logic in code; lets the LLM drive the Phase transitions based on the text protocol.
- **Implementation**:
  - Add `ResearchProtocol` class to load MD files.
  - Extend `ResearchPromptOptions` to accept protocol type (Industry vs Company).
  - Inject `Industry Template` via `customMessage` entry in the session, effectively RAG.

### 2. Task/Plan Persistence
- **Decision**: Use standard Markdown files (`task.md`, `implementation_plan.md`) in the research directory.
- **Rationale**:
  - Human-readable and editable.
  - Persistent across session restarts.
  - Can be parsed by the agent to resume state (e.g., "Check task.md to see what's done").

### 3. DCF Parameter Output
- **Decision**: Dual file output (`[ticker]_dcf_params.json` + `dcf_parameters.md`).
- **Rationale**:
  - JSON for machine consumption (Valuation Engine / Mapping Module).
  - Markdown for human verification and auditability.
  - Created by a specialized `MetricsExtractor` tool or just LLM file writing.

### 4. Concurrency Model
- **Decision**: `Promise.all` with concurrency limit (p-limit style).
- **Rationale**:
  - Simple to implement within Node.js.
  - `createAgentSession` is async and isolated.
  - Failure in one promise doesn't crash others (using `Promise.allSettled`).

### 5. Industry Knowledge PRs
- **Decision**: File-based "PR" simulation.
- **Mechanism**:
  - Companies write "proposed changes" to a `_pr_queue/` folder.
  - A post-processing script (Coordinator) merges them.
  - Tiered approval: New keys = auto-merge; Existing keys = conflict/manual review.

## Unknowns Resolved
- **SDK ability to inject context**: Confirmed via `createAgentSession` options (`systemPrompt` is derived from `prompts.ts`, need to make it dynamic).
- **Tooling**: Existing `writeTool` and `readTool` are sufficient for file ops.
