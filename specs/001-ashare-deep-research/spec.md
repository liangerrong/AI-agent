# Feature Specification: A-Share Deep Research Agent & Investment System

**Feature Branch**: `001-ashare-deep-research`
**Updated**: 2026-02-16
**Status**: Revised Draft (v3 — Concurrency & Token Accounting)
**Input**: User transcript defining a dual-layer industry/stock research system with separate trading and monitoring modules.
**Research Protocol Reference**: `Deep Research.md` (Phase 0-7 protocol for single-company deep research).
**Output Reference**: `阿里巴巴/RESEARCH/alibaba/` (example deliverables for Alibaba Group).

## System Architecture

The system consists of three orthogonal modules:
1.  **Research Agent** (The "Factory"): Produces insights and valuation.
    - **Industry Layer**: Maintains a generalized "Industry Knowledge Base" (e.g., `construction.md`).
    - **Corporate Layer**: Researches individual stocks using the Industry Knowledge Base as RAG input, following the `Deep Research.md` protocol (simplified/adapted).
    - **Feedback Loop**: Insights from corporate research update the Industry Knowledge Base via Pull Requests.
    - **Concurrent Execution**: Supports parallel research of multiple companies within the same or different industries, with configurable concurrency limits.
2.  **Trading Agent** (The "Trader"):
    - Makes Buy/Sell decisions based on "Intrinsic Value" vs "Market Price".
    - Manages position sizing and holding periods.
3.  **Event Monitor** (The "Sentinel"):
    - Continuously monitors specific risk events identified in the Research Report.
    - Triggers alerts or sell signals when key assumptions change.

### Cross-Cutting: Token Accounting

All LLM interactions across every module MUST be instrumented with token counting. At the end of each research task (or batch), the system outputs a **Token Usage Summary** including:
- Total Input Tokens
- Total Output Tokens
- Estimated Cost (based on configurable pricing)
- Per-company breakdown (in batch mode)

## User Scenarios & Testing

### User Story 1 - Industry Knowledge Initialization & Iteration (P0)

As a researcher, I want the agent to maintain an "Industry Knowledge Base" that evolves as it researches more companies, so that the analysis becomes more standardized and insightful over time.

**Why this priority**: This is the "brain" of the system. Without a shared framework, individual company research is isolated and inconsistent.

**Acceptance Scenarios**:
1.  **Given** an industry (e.g., "Construction"), **When** the agent starts, **Then** it checks for an existing `construction.md`. If missing, it creates a template.
2.  **Given** a completed research on "China State Construction" (601668), **When** the agent finds a new valuation driver (e.g., "PPP Project Payment Cycle"), **Then** it proposes an update (PR) to `construction.md`.

### User Story 2 - Corporate Research with DCF Mapping (P1)

As a fundamental analyst, I want the agent to translate qualitative business info (orders, strategy) into quantitative DCF parameters (Growth Rate, ROE) using the Industry Knowledge Base, so that I get a defensible Intrinsic Value.

**Why this priority**: This "mapping" capability is the core functional requirement distinguishing this agent from a simple data fetcher.

**Research Protocol**: Each company follows a simplified version of the `Deep Research.md` protocol:
- Phase 1: Research Contract (scope, hypotheses)
- Phase 2: Retrieval Plan (sub-questions, data sources)
- Phase 3: Iterative Data Collection (financials + web search)
- Phase 5: Report Synthesis (with DCF mapping as core output)
- Phase 6: QA (citation audit, numeric audit)

**Output Format** (reference: `阿里巴巴/RESEARCH/alibaba/`):
- `00_research_contract.md` — Scope & Hypotheses
- `07_final_report.md` — Full research report with valuation
- `[ticker]_valuation.json` — Machine-readable DCF output

**Acceptance Scenarios**:
1.  **Given** construction industry knowledge, **When** analyzing "China State Construction" (601668), **Then** the agent outputs specific projected values for Revenue Growth and WACC, explicitly citing business reasons (e.g., "High overseas backlog supports 5% growth").
2.  **Given** the projected parameters, **Then** the system calculates the **Intrinsic Value** using a standard DCF model.


### User Story 3 - Concurrent Batch Research (P1)

As a portfolio manager, I want to research multiple companies in parallel (e.g., "中国建筑" and "中国铁建" simultaneously), so that I can efficiently cover an entire industry sector overnight.

**Why this priority**: Single-company serial research is too slow for industry-level coverage. Concurrency is a practical necessity.

**Acceptance Scenarios**:
1.  **Given** a list of tickers `["601668", "601186"]`, **When** the user starts a batch research, **Then** the system launches concurrent research tasks with a configurable concurrency limit (default: 3).
2.  **Given** concurrent research tasks, **When** all tasks complete, **Then** the system outputs a summary table comparing key metrics across companies and a per-company token usage breakdown.
3.  **Given** one research task fails (e.g., API error), **Then** the other tasks continue to completion. The failed task is logged and can be retried.

### User Story 4 - Token Usage Tracking & Cost Transparency (P1)

As a cost-conscious user, I want to see the exact token consumption of each research session, so that I can budget my LLM API costs and compare efficiency across different research depths.

**Why this priority**: Concurrent research can cause cost explosion. Transparency is essential for responsible usage.

**Acceptance Scenarios**:
1.  **Given** a completed research task, **Then** the system prints a "Token Usage Summary" at the end, showing Input/Output token counts and estimated cost.
2.  **Given** a batch of 5 stocks, **Then** the summary includes a per-stock breakdown and a total, enabling cost-per-report analysis.
3.  **Given** a configurable `token_budget` parameter, **When** the budget is exceeded mid-research, **Then** the system gracefully stops and outputs partial results with a warning.

### User Story 5 - Risk-Based Event Monitoring (P2)

As a portfolio manager, I want the system to automatically monitor *specific* risk events identified in the research report, so that I am alerted only when critical assumptions are challenged.

**Why this priority**: Specific monitoring prevents information overload and focuses on what actually matters for the investment thesis.

**Acceptance Scenarios**:
1.  **Given** a research report listing "Steel Price Hike" as a key risk, **When** the Event Monitor runs, **Then** it specifically tracks steel price indices, ignoring irrelevant news.
2.  **Given** a breach in a monitored condition (e.g., Steel Price > Threshold), **Then** an alert is generated for the Trading Agent.

### User Story 6 - Trading Decision & Simulation (P3)

As a trader, I want the system to simulate a portfolio based on Intrinsic Value/Price divergence, so that I can validate the research quality via forward-looking paper trading.

**Why this priority**: Validates the end-to-end value of the research. Note: We avoid backtesting due to data leakage risks; we use forward simulation.

**Acceptance Scenarios**:
1.  **Given** Intrinsic Value > Market Price + Margin of Safety, **Then** the Trading Agent signals a "Buy".
2.  **Given** a simulated portfolio, **When** time passes, **Then** the system tracks performance against a benchmark.

---

## Test Cases (Validation)

### Test Case 1: 中国建筑 (601668) — Single Research

- **Input**: `research --ticker 601668`
- **Expected Output**:
  - `reports/601668_research.md`: Full report following Deep Research protocol structure.
  - `reports/601668_valuation.json`: DCF valuation with revenue growth, WACC, intrinsic value.
  - `knowledge/construction.md`: Created or updated with Construction industry drivers.
  - **Token Summary**: Total input/output tokens and estimated cost printed at end.
- **Key Validation Points**:
  - Report covers: Business Analysis (央企基建龙头、房建+基建+地产), Competitive Landscape (vs 中国中铁/中国铁建/中国交建), DCF Mapping (PPP回款周期→现金流, 海外订单→增长率).
  - Valuation JSON contains reasonable PE/PB/DCF values for a construction SOE.

### Test Case 2: 中国铁建 (601186) — Single Research

- **Input**: `research --ticker 601186`
- **Expected Output**:
  - `reports/601186_research.md`: Full report.
  - `reports/601186_valuation.json`: DCF valuation.
  - `knowledge/construction.md`: Updated if new drivers found (e.g., "铁路投资周期").
  - **Token Summary**: Printed at end.
- **Key Validation Points**:
  - Report covers: Business Analysis (基建+铁路+房地产+设计), 与 601668 的竞对对比.
  - Industry Knowledge PR proposes updates based on 601186-specific findings.

### Test Case 3: Concurrent Batch — 601668 + 601186

- **Input**: `research --tickers 601668,601186 --concurrency 2`
- **Expected Output**:
  - Both reports generated **concurrently** (wall-clock time < 2x single report time).
  - Comparative summary table showing side-by-side metrics.
  - **Token Summary**: Per-company breakdown + total.
  - `knowledge/construction.md`: Aggregated updates from both companies.
- **Key Validation Points**:
  - No race conditions on shared `construction.md` (write lock or queue).
  - Each report is independent and complete.
  - Token usage is tracked per-company accurately.

---

## Edge Cases

- **Contradictory Industry Updates**: Two companies suggest conflicting updates to the Industry Knowledge Base. (System should flag for human review or prioritize the market leader's pattern).
- **Mapping Failure**: Agent cannot map a novel business model to DCF parameters. (Fallback to relative valuation e.g., PE/PB and flag uncertainty).
- **Data Gap**: Lack of specific event data (e.g., private project details). (Monitor proxy indicators instead).
- **Concurrent Write Conflict**: Multiple research tasks try to update Industry Knowledge simultaneously. (Use a queue: all updates are proposed as "PRs" and merged sequentially after research completes).
- **Token Budget Exceeded**: Mid-research, the cumulative token count exceeds the budget. (Graceful stop: output partial report with `[INCOMPLETE: Token budget exceeded]` marker).

## Requirements

### Functional Requirements

- **FR-001 (Industry)**: System MUST support reading and updating a shared `industry.md` knowledge base.
- **FR-002 (Research)**: System MUST accept Industry Knowledge as context (RAG) when researching a specific stock.
- **FR-003 (Valuation)**: System MUST include a logic module to map text/business description -> DCF parameters (Growth, Margin, ROE, WACC).
- **FR-004 (Output)**: Research Report MUST include a specialized "Risk Monitoring Plan" section listing specific events/indicators to watch.
- **FR-005 (Monitor)**: Event Monitor MUST parse the "Risk Monitoring Plan" and configure specific data fetchers (News/Price/Macro) accordingly.
- **FR-006 (Trading)**: Trading Agent MUST execute decisions based on `Intrinsic Value / Current Price > Threshold`.
- **FR-007 (Concurrency)**: System MUST support concurrent execution of multiple research tasks with a configurable concurrency limit (default: 3).
- **FR-008 (Token Accounting)**: System MUST track and report token usage (input/output) for EVERY LLM call, aggregated per-task and per-batch.
- **FR-009 (Error Isolation)**: In concurrent mode, failure of one research task MUST NOT affect others.
- **FR-010 (Token Budget)**: System SHOULD support an optional `token_budget` parameter that triggers graceful early stop.

### Key Entities

- **IndustryKnowledge**: Markdown file containing analysis framework, key drivers, and common risks.
- **CompanyResearch**: Markdown file with Business Analysis, DCF Mapping logic, and Risk Plan.
- **ValuationModel**: JSON structure with DCF inputs and calculated Intrinsic Value.
- **MonitoringTask**: Structured object { TriggerEvent: string, DataSource: string, Threshold: value }.
- **TokenUsageRecord**: { task_id, ticker, input_tokens, output_tokens, estimated_cost, timestamp }.
- **BatchResult**: { results: CompanyResearch[], summary: ComparativeTable, token_usage: TokenUsageRecord[] }.

## Success Criteria

### Measurable Outcomes

- **SC-001 (Coverage)**: Industry Knowledge Base covers >80% of common valuation drivers for the target sector after researching 5 leading companies.
- **SC-002 (Mapping Quality)**: In Double-Blind Tests, human experts rate the AI's "Business -> DCF" mapping logic as "Reasonable" or better in >70% of cases.
- **SC-003 (Monitoring)**: Event Monitor successfully captures >90% of materialized risks that were explicitly listed in the monitoring plan.
- **SC-004 (Performance)**: Simulated portfolio tracks or exceeds the industry index (though this is a long-term lag metric).
- **SC-005 (Concurrency Efficiency)**: Batch research of N companies completes in < 1.5x the time of a single research (given sufficient concurrency limit).
- **SC-006 (Token Transparency)**: 100% of LLM calls are tracked. Token report matches actual API billing within 5% tolerance.

### Qualitative Validation
- **Double-Blind Test**: Human experts evaluate AI reports vs. Human reports without knowing the author.
- **Test Case Validation**: 中国建筑 (601668) and 中国铁建 (601186) reports are reviewed by domain experts.
