# Implementation Plan: Agent Cost Optimization

> Created: 2026-02-18 | Based on: [spec.md](file:///c:/Users/leo/Desktop/Python/AI%20agent/specs/004-cost-optimization/spec.md)

## Technical Context

| Item              | Current                       | Target                     |
| ----------------- | ----------------------------- | -------------------------- |
| Session lifecycle | Single session for ALL Phases | New session per Phase      |
| Context growth    | O(n²) cumulative              | O(n) constant per Phase    |
| Data source       | LLM search → web scraping     | Pre-fetched akshare JSON   |
| Model selection   | Single model (env var)        | Per-phase model tiering    |
| System prompt     | Full protocol (~5K tokens)    | Phase slice (~1-2K tokens) |

### Key Files

| File                                                                                                                                                | Role                           |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| [industry.ts](file:///c:/Users/leo/Desktop/Python/AI%20agent/temp_pi_mono/packages/ashare-research-agent/src/core/research/runner/industry.ts)      | Industry research orchestrator |
| [company.ts](file:///c:/Users/leo/Desktop/Python/AI%20agent/temp_pi_mono/packages/ashare-research-agent/src/core/research/runner/company.ts)        | Company research orchestrator  |
| [protocol/index.ts](file:///c:/Users/leo/Desktop/Python/AI%20agent/temp_pi_mono/packages/ashare-research-agent/src/core/research/protocol/index.ts) | Protocol loader & parser       |
| [model-config.ts](file:///c:/Users/leo/Desktop/Python/AI%20agent/temp_pi_mono/packages/ashare-research-agent/src/core/model-config.ts)              | Model selection logic          |
| [sdk.ts](file:///c:/Users/leo/Desktop/Python/AI%20agent/temp_pi_mono/packages/ashare-research-agent/src/core/sdk.ts)                                | `createAgentSession()` factory |
| [akshare_bridge.py](file:///c:/Users/leo/Desktop/Python/AI%20agent/temp_pi_mono/packages/ashare-research-agent/scripts/akshare_bridge.py)           | Existing Python data fetcher   |

---

## Proposed Changes

### Component 1: Session-per-Phase (Core Refactor)

The main cost driver. Move `createAgentSession()` from OUTSIDE the phase loop to INSIDE it.

#### [MODIFY] [industry.ts](file:///c:/Users/leo/Desktop/Python/AI%20agent/temp_pi_mono/packages/ashare-research-agent/src/core/research/runner/industry.ts)

**Current** (lines 78-84): Session created once before loop
```typescript
const { session } = await createAgentSession({...});
// ... later ...
while (phase) {
    await session.prompt(phasePrompt);  // same session each time
}
```

**Proposed**: Session created inside loop, destroyed after each phase
```typescript
while (phase) {
    const { session } = await createAgentSession({
        model: getModelForPhase(phase.number, "industry"),
        systemPrompt: protocol.getPhaseSystemPrompt(phase.number),
        ...
    });
    // Inject context: task.md + previous deliverables
    await session.prompt(buildPhaseContext(industryDir, phase));
    await session.prompt(phasePrompt);
    // Session automatically GC'd at end of iteration
}
```

Changes:
1. Move `createAgentSession()` inside `while (phase)` loop
2. Use `getModelForPhase()` for model tiering
3. Use `protocol.getPhaseSystemPrompt()` instead of `getSystemPrompt()`
4. Add context injection helper `buildPhaseContext()`
5. Keep retry logic inside the same session (retry uses same session instance)

#### [MODIFY] [company.ts](file:///c:/Users/leo/Desktop/Python/AI%20agent/temp_pi_mono/packages/ashare-research-agent/src/core/research/runner/company.ts)

Same refactoring as industry.ts, plus:
1. Call `prefetchFinancialData()` before phase loop
2. Inject financial data path in Phase 0+ context
3. Inject industry context in each session instead of just once

---

### Component 2: Phase Context Builder

New module to construct the minimal context for each phase session.

#### [NEW] [phase-context.ts](file:///c:/Users/leo/Desktop/Python/AI%20agent/temp_pi_mono/packages/ashare-research-agent/src/core/research/runner/phase-context.ts)

```typescript
export interface PhaseContext {
    taskStatus: string;        // task.md content
    previousDeliverables: string;  // content of prev phase's output files
    financialDataPath?: string;    // path to pre-fetched data
    industryContext?: string;      // industry analysis summary
}

/**
 * Build minimal context for a phase session.
 * Each phase only gets its DIRECT dependency's output.
 */
export function buildPhaseContext(
    projectDir: string,
    phase: ProtocolPhase,
    options?: { financialDataPath?: string; industryContext?: IndustryContext }
): string;

/**
 * Get the list of files from previous phase that should be injected as context.
 * Uses a dependency map: Phase N depends on Phase N-1's deliverables.
 */
export function getPhaseDependencies(phaseNumber: number, protocolType: "company" | "industry"): string[];
```

### Component 3: Model Tiering

#### [NEW] [phase-model-config.ts](file:///c:/Users/leo/Desktop/Python/AI%20agent/temp_pi_mono/packages/ashare-research-agent/src/core/research/runner/phase-model-config.ts)

```typescript
import type { ModelProfile } from "../../model-config.js";

export interface PhaseModelMapping {
    /** Phase ranges for cheap model (data gathering) */
    cheapPhases: Set<number>;
    /** Phase ranges for powerful model (analysis) */
    powerPhases: Set<number>;
}

const INDUSTRY_MODEL_MAP: PhaseModelMapping = {
    cheapPhases: new Set([0, 1, 2, 6, 8]),     // data gathering + QA
    powerPhases: new Set([3, 4, 5]),            // DCF, competition, guide
};

const COMPANY_MODEL_MAP: PhaseModelMapping = {
    cheapPhases: new Set([0, 1, 1.1, 1.5, 7]),        // planning, data collection
    powerPhases: new Set([2, 3, 3.5, 4, 5, 6]),       // analysis, forecasting, valuation
};

/**
 * Get the appropriate ModelProfile for a given phase.
 * Returns cheap model for data phases, powerful model for analysis phases.
 */
export function getModelForPhase(
    phaseNumber: number,
    protocolType: "company" | "industry"
): ModelProfile;
```

---

### Component 4: Protocol Prompt Slicing

#### [MODIFY] [protocol/index.ts](file:///c:/Users/leo/Desktop/Python/AI%20agent/temp_pi_mono/packages/ashare-research-agent/src/core/research/protocol/index.ts)

Add new method:

```typescript
/**
 * Return a sliced system prompt for a specific phase.
 * Includes: global rules + current phase instructions only.
 * ~60-70% smaller than full protocol.
 */
getPhaseSystemPrompt(phaseNumber: number): string {
    const globalRules = this.extractGlobalRules();  // intro + style rules
    const phaseSection = this.extractPhaseSection(phaseNumber);
    return `${globalRules}\n\n---\n\n${phaseSection}`;
}

private extractGlobalRules(): string;      // content before first "# Phase" heading
private extractPhaseSection(n: number): string;  // content of "# Phase N" section
```

---

### Component 5: Financial Data Pre-fetch

#### [NEW] [prefetch_financial_data.py](file:///c:/Users/leo/Desktop/Python/AI%20agent/temp_pi_mono/packages/ashare-research-agent/scripts/prefetch_financial_data.py)

Consolidates all data types from `akshare_bridge.py` into a single JSON file.

```python
"""
Batch pre-fetch all financial data for a stock.

Usage:
    python prefetch_financial_data.py --code 601668 --output /path/to/company/

Output: {output}/prefetched_financial_data.json
"""
# Calls: fetch_financials + fetch_valuation + fetch_price
# Handles errors gracefully (partial data OK)
# Output structure: { financials: {...}, valuation: {...}, price: {...}, _meta: {...} }
```

#### [MODIFY] [company.ts](file:///c:/Users/leo/Desktop/Python/AI%20agent/temp_pi_mono/packages/ashare-research-agent/src/core/research/runner/company.ts)

Add before phase loop:
```typescript
// Pre-fetch financial data
const financialDataPath = await prefetchFinancialData(ticker, projectDir);
// financialDataPath = "projectDir/prefetched_financial_data.json"
```

---

### Component 6: Output Budget (Phase Prompt Enhancement)

#### [MODIFY] [industry.ts](file:///c:/Users/leo/Desktop/Python/AI%20agent/temp_pi_mono/packages/ashare-research-agent/src/core/research/runner/industry.ts) & [company.ts](file:///c:/Users/leo/Desktop/Python/AI%20agent/temp_pi_mono/packages/ashare-research-agent/src/core/research/runner/company.ts)

Add word count constraints to phase prompt template:
```typescript
const phasePrompt = `**PHASE EXECUTION START**
Current Phase: ${phase.number} - ${phase.name}
Target Directory: ${projectDir}
Deliverables:
${phase.deliverables.map((d) => `- ${d}`).join("\n")}

**OUTPUT CONSTRAINTS**:
- Maximum ${getMaxWords(phase.number)} words per deliverable file
- Be concise and data-driven. Avoid verbose prose.
- Focus on quantitative data points and actionable insights.

Reply "PHASE_COMPLETE" when done.`;
```

---

## Verification Plan

### Automated Tests

1. **Unit Tests**: `phase-context.test.ts`, `phase-model-config.test.ts`, `protocol-slicing.test.ts`
   - Test context builder produces correct dependency chain
   - Test model tiering returns correct model per phase
   - Test protocol slicing returns correct sections

2. **Integration Test**: `scripts/cost-test.ts`
   - Run industry research with `建筑业` (same as current test)
   - Compare token usage per phase vs baseline
   - Target: each Phase < 50K input tokens

3. **Python Test**: `scripts/test_prefetch.py`
   - Verify `prefetch_financial_data.py` returns valid JSON for known stocks
   - Test error handling with invalid stock codes

### Manual Verification

1. Compare research quality: run old vs new on same industry, diff deliverables
2. Monitor `TokenCounter` output for per-phase cost breakdown
3. Verify resume works: kill mid-run, restart, confirm it picks up from last complete phase
