# Implementation Plan: A-Share Deep Research Agent & Investment System

**Branch**: `001-ashare-deep-research` | **Date**: 2026-02-16 | **Spec**: [Link](./spec.md)
**Input**: Feature specification from `/specs/001-ashare-deep-research/spec.md`

## Summary

Build an autonomous investment research system with three orthogonal agents: Research (Industry/Corporate loop), Trading (Decision/Simulation), and Event Monitor. The system supports **concurrent research** of multiple companies and **token usage tracking** for cost transparency. It leverages a shared "Industry Knowledge Base" to standardize analysis and evolve over time, focusing on "Business -> DCF" parameter mapping via the `Deep Research.md` protocol.

## Technical Context

**Language/Version**: TypeScript 5.7+ (Node.js >=20)
**Primary Dependencies**:
- `@mariozechner/pi-agent-core`: Core agent framework
- `@mariozechner/pi-ai`: LLM interface (token counting hooks here)
- `cheerio`/`puppeteer`: For web search/scraping
- `akshare` (Python): via child_process bridge for A-share data
- `p-limit` or custom Semaphore: For concurrency control
**Storage**: File-based (Markdown for reports/knowledge, JSON for valuation/config)
**Testing**: Vitest for unit/integration tests
**Target Platform**: Local CLI (Windows/Linux/macOS)
**Project Type**: Monorepo package (`packages/ashare-research-agent`)
**Performance Goals**:
- Single research report: < 5 mins
- Batch N stocks (concurrency=3): < 1.5x single report time
- Event monitoring check: < 30s
**Constraints**:
- API rate limits (Simulated/Mock data for dev)
- Context window management (Use RAG for Industry Knowledge)
- Token budget enforcement (graceful stop on budget exceeded)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **Library-First**: Core logic in `src/core`, exposed via CLI.
- [x] **CLI Interface**: `deep-research` binary provided.
- [x] **Test-First**: TDD mandated for all modules.
- [x] **Simplicity**: File-based persistence (Markdown/JSON) avoids DB complexity.

## Project Structure

### Documentation (this feature)

```text
specs/001-ashare-deep-research/
├── plan.md              # This file
├── spec.md              # Feature specification (v3)
├── research.md          # Technology research findings
├── data-model.md        # Knowledge base & Report schemas
├── quickstart.md        # Usage guide
├── contracts/           # API/Tool definitions
└── tasks.md             # Implementation tasks
```

### Source Code (repository root)

```text
packages/ashare-research-agent/
├── src/
│   ├── cli/                        # CLI Entry points
│   │   ├── research.ts             # `research --ticker/--tickers` command
│   │   ├── monitor.ts              # `monitor --tasks` command
│   │   └── trade.ts                # `trade --simulate` command
│   ├── core/
│   │   ├── research/               # Research Agent Logic
│   │   │   ├── industry/           # Industry Knowledge Manager
│   │   │   │   └── knowledge-manager.ts
│   │   │   ├── dcf/                # DCF Model & Mapping Logic
│   │   │   │   ├── dcf-model.ts
│   │   │   │   └── mapper.ts       # LLM-based Business->DCF
│   │   │   ├── reporter.ts         # Report Generator (Markdown)
│   │   │   └── batch.ts            # ★ Concurrent batch orchestrator
│   │   ├── trading/                # Trading Agent Logic
│   │   │   ├── strategy.ts
│   │   │   ├── portfolio.ts
│   │   │   └── schema.ts
│   │   ├── monitor/                # Event Monitor Logic
│   │   │   ├── scheduler.ts
│   │   │   ├── parser.ts
│   │   │   ├── fetchers.ts
│   │   │   └── schema.ts
│   │   ├── token/                  # ★ Token Accounting
│   │   │   ├── counter.ts          # Token counter hook
│   │   │   └── reporter.ts         # Usage summary formatter
│   │   └── tools/                  # Agent Tools
│   │       ├── financial-tool.ts
│   │       ├── search-tool.ts
│   │       └── index.ts
│   └── types/                      # Shared Types
│       └── agent-types.ts
│
├── tests/
│   ├── unit/                       # DCF logic, Token counter, Tool parsing
│   ├── integration/                # Full research loop simulations
│   └── e2e/                        # ★ Test cases: 601668, 601186, Batch
│       ├── 601668-research.test.ts # 中国建筑 single research
│       ├── 601186-research.test.ts # 中国铁建 single research
│       └── batch-research.test.ts  # Concurrent batch test
│
└── .research/                      # Runtime data (gitignored)
    ├── knowledge/                  # Industry Knowledge Base
    │   └── construction.md
    ├── reports/                    # Generated reports
    │   ├── 601668_research.md
    │   ├── 601668_valuation.json
    │   ├── 601186_research.md
    │   └── 601186_valuation.json
    └── monitor_tasks.json          # Active monitoring tasks
```

**Structure Decision**: Monorepo package extending `coding-agent` structure but refactored into distinct functional modules (Research/Trading/Monitor) with new `token/` and `batch.ts` for concurrency and cost tracking. Test cases for 601668/601186 in `tests/e2e/`.

## Concurrency Architecture

```text
┌───────────────────────────────────────────────┐
│  CLI: research --tickers 601668,601186 --c 2  │
└───────────────┬───────────────────────────────┘
                │
                ▼
┌───────────────────────────┐
│  BatchOrchestrator        │
│  ├─ Semaphore (limit=2)   │
│  ├─ TokenCounter (shared) │
│  └─ IndustryKnowledge     │
│     (read-only snapshot)  │
└─────┬──────────┬──────────┘
      │          │
      ▼          ▼
┌──────────┐ ┌──────────┐
│ Research  │ │ Research  │
│ 601668   │ │ 601186   │
│ (worker) │ │ (worker) │
└────┬─────┘ └────┬─────┘
     │             │
     ▼             ▼
┌───────────────────────────┐
│  Post-Batch Merge         │
│  ├─ Merge Industry PRs    │
│  ├─ Generate Comparison   │
│  └─ Print Token Summary   │
└───────────────────────────┘
```

**Key Design Decisions**:
- Industry Knowledge is **read-only** during concurrent research (snapshot taken before batch starts).
- Updates are collected as "PRs" and merged **sequentially** after all tasks complete.
- Token counter is **thread-safe** (atomic increment per LLM call).
- Each worker catches its own errors — one failure doesn't kill the batch.

## Token Accounting Architecture

```text
┌──────────────┐
│ LLM Interface│  ← Hook: onTokenUsage(input, output)
└──────┬───────┘
       │
       ▼
┌──────────────────┐
│ TokenCounter     │
│ ├─ taskId        │
│ ├─ inputTokens   │
│ ├─ outputTokens  │
│ └─ calls[]       │
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│ TokenReporter    │
│ ├─ perTaskSummary│
│ ├─ totalSummary  │
│ └─ estimatedCost │
└──────────────────┘
```

Output example:
```
═══════════════════════════════════════
  Token Usage Summary
═══════════════════════════════════════
  Task       │ Input    │ Output  │ Cost
  ───────────┼──────────┼─────────┼──────
  601668     │ 125,430  │ 18,200  │ $0.48
  601186     │ 118,700  │ 16,800  │ $0.43
  ───────────┼──────────┼─────────┼──────
  Total      │ 244,130  │ 35,000  │ $0.91
═══════════════════════════════════════
```

## Complexity Tracking

| Violation             | Why Needed                                     | Simpler Alternative Rejected Because                                                  |
| --------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------- |
| Multi-Agent Modules   | Segregation of duties (Research vs Trading)    | A single monolithic agent would hallucinate trading decisions based on research bias. |
| Python Bridge         | Access to AkShare (best free A-share source)   | Building a TypeScript A-share scraper from scratch is high maintenance/effort.        |
| Semaphore Concurrency | Parallel research across stocks for efficiency | Serial execution is too slow for industry coverage (>30 mins per stock).              |
| Token Counter Hook    | Cost transparency in multi-LLM-call workflows  | Without it, concurrent research costs are invisible and uncontrollable.               |
