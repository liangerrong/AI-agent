# Research & Technical Decisions (Phase 0)

**Feature**: A-Share Deep Research Agent & Investment System
**Branche**: `001-ashare-deep-research`
**Date**: 2026-02-15

## 1. Web Search & Scraping

- **Problem**: Need to fetch recent news, analyst opinions, and industry data from the web headless-ly.
- **Decision**: Use **Tavily API** (if allowed) or **DuckDuckGo/SerpApi** via `node-fetch`. For page content extraction, use `cheerio` + `readability`.
- **Rationale**:
  - `Tavily` involves less "fighting anti-scraping".
  - `DuckDuckGo` is free but flaky.
  - Fallback: Use `puppeteer` only if specifically needed for SPA sites (high overhead).
- **Alternatives Considered**:
  - `Puppeteer` for everything: Too resource-heavy for simple news fetching.
  - `Jina.ai`: Great for LLM-ready text, but paid/rate-limited.

## 2. A-Share Financial Data Source

- **Problem**: Need reliable, free/cheap A-Share financial data (financials, PE/PB, price).
- **Decision**: **Bridged Python Script using AkShare**.
- **Rationale**:
  - **AkShare** is the de-facto standard open-source library for Chinese financial data (wrapping Sina, EastMoney, etc.).
  - Node.js ecosystem lacks a comparable library.
  - The bridge pattern is simple: `exec('python fetch_data.py --code 600519')`.
- **Architecture**:
  - Typescript Tool calls -> `child_process.exec` -> Python Script (AkShare) -> JSON stdout -> Typescript.

## 3. Industry Knowledge Base Format

- **Problem**: How to store and iterate on "Industry Knowledge" (e.g., Valuation drivers for Construction).
- **Decision**: **Markdown Files** in a `.research/knowledge` repository.
- **Rationale**:
  - Human-readable and editable.
  - Diffing (for "PR" mechanism) is native to Git/Text.
  - LLMs are optimized for reading Markdown.
- **Structure**:
  - `construction.md`: "## Valuation Drivers\n - Driver 1..."
  - `semiconductor.md`

## 4. DCF Mapping Logic

- **Problem**: Mapping qualitative business text to quantitative DCF parameters.
- **Decision**: **LLM-based Logic Module with Schema Enforcement**.
- **Rationale**:
  - Hard rules (regex) cannot handle "Overseas expansion is speeding up".
  - Use a dedicated "Thinking" model (e.g., DeepSeek-R1) to output a JSON object: `{ "revenue_growth": 0.15, "rationale": "Overseas expansion..." }`.

## 5. Event Monitor Architecture

- **Problem**: How to "continuously" monitor without burning tokens or CPU.
- **Decision**: **Cron-based Polling** + **Diff Check**.
- **Rationale**:
  - Not strictly "real-time". Checking every 4 hours or daily is sufficient for "Deep Research" risks.
  - Use `node-cron` to schedule checks.
  - Store "Last Known State" in `monitor_state.json`. Comparison logic triggers alerts.
