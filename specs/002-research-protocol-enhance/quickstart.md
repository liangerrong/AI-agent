# Quickstart: Deep Research Protocol Enhancement

## Prerequisites

- Node.js 18+
- API Key for your LLM provider
- Python (for `speckit` tools, optional if using direct CLI)

## Installation

```bash
npm install
npm run build
```

## Usage

### 1. Initialize Research (Phase -1)

Create task.md and implementation_plan.md without starting research:

```bash
npx tsx scripts/run-research.ts --ticker 601668 --init-only
```

Verify files in `RESEARCH/中国建筑_601668/`.

### 2. Run Single Company Research

Execute full protocol (Phase -1 to 8):

```bash
npx tsx scripts/run-research.ts --ticker 601668 --intensity standard
```

### 3. Run Industry + Concurrent Company Research

Research "Construction" industry first, then parallel research on 3 companies:

```bash
npx tsx scripts/run-research.ts --industry "建筑" --tickers "601668,601186,601800" --concurrency 3
```

- Watch `RESEARCH/_industry_建筑/` for shared template.
- Watch `RESEARCH/[company]/` for parallel progress.

### 4. Verify Completion

Run QA check on a delivered project:

```bash
npx tsx scripts/run-research.ts --ticker 601668 --check-completion
```

Check result in `RESEARCH/中国建筑_601668/09_qa/qa_completion_check.md`.
