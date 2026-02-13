# A-Share Deep Research Agent: Quick Start Guide

**Branch**: `001-ashare-deep-research`
**Version**: 0.2.0 (Dual-Layer Architecture)

How to use the research, trading, and monitoring agents.

## 1. Setup

### Prerequisites
- Node.js >= 20
- Python 3.9+ (with `akshare` installed: `pip install akshare pandas requests`)
- (Optional) Tavily API Key for web search.

### Installation

```bash
cd packages/ashare-research-agent
npm install
npm run build
```

## 2. Research Agent (The "Factory")

### Basic Mode (Single Stock)
Research a specific company. The agent will check `knowledge/industry.md` first.

```bash
# Research China State Construction (601668)
npm start research -- --ticker 601668
# Output: reports/601668_research.md
```

### Industry Mode (Batch)
Research an entire sector to build/update the Industry Knowledge Base.

```bash
# Research White Liquor sector (auto-discovery)
npm start research -- --industry "White Liquor" --batch
# Output: knowledge/white_liquor.md, reports/*_research.md
```

## 3. Trading Agent (The "Trader")

Simulate portfolio decisions based on generated research reports.

```bash
# Run trading logic against current prices
npm start trade -- --simulate --portfolio .research/portfolio.json
# Output: Trade log, Updated portfolio.json
```

## 4. Event Monitor (The "Sentinel")

Check risk conditions defined in research reports.

```bash
# Run monitoring tasks (check steel prices, news sentiment, etc.)
npm start monitor -- --tasks .research/monitor_tasks.json
# Output: Alerts if thresholds breached.
```

## 5. Development Workflow

### Adding a New Valuation Metric
1. Update `src/core/research/dcf/metrics.ts`
2. Update `knowledge/industry_template.md` (if applicable)
3. Update `src/core/tools/financial-tool.ts` (Python bridge)

### Debugging
Run with `DEBUG=*` for verbose logs.

```bash
DEBUG=* npm start research -- --ticker 600519
```
