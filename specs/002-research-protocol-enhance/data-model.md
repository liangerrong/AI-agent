# Data Model: Research Protocol Enhancement

## Core Files

### Task File (`task.md`)

Located at `/RESEARCH/[project_name]/task.md`.

```markdown
# Research Task Checklist: [Project Name]

## Phase -1: Initialization
- [x] Create task.md
- [x] Create implementation_plan.md
- [ ] Load Industry Knowledge (if applicable)

## Phase 0: Complexity Triage
- [ ] Determine Intensity Level (Quick/Standard/Deep/Exhaustive)
...

## Phase [N]: [Name]
- [ ] [Deliverable 1]
- [ ] [Deliverable 2]

## Phase 8: Completion Self-Check
- [ ] Verify Research Contract
- [ ] Verify Hypotheses
- [ ] Verify Deliverables
```

### Implementation Plan (`implementation_plan.md`)

Located at `/RESEARCH/[project_name]/implementation_plan.md`.

```markdown
# Implementation Plan: [Project Name]

## 1. Research Contract
- **Scope**: [Definition]
- **Hypotheses Template**: [H1, H2, ...]
- **Intensity**: [Level]

## 2. Approach
- **Industry Context**: [Path to industry template]
- **Sub-Questions**: [Q1, Q2, ...]

## 3. Deliverables
- [List of expected files]
```

### DCF Parameters (`[ticker]_dcf_params.json`)

Located at `/RESEARCH/[project_name]/[ticker]_dcf_params.json`.

```json
{
  "ticker": "601668",
  "valuation_date": "2026-02-18",
  "wacc": {
    "rf": 0.023,
    "beta": 0.85,
    "erp": 0.055,
    "cost_of_equity": 0.06975,
    "cost_of_debt_after_tax": 0.032,
    "debt_ratio": 0.4,
    "wacc_value": 0.05465
  },
  "growth": {
    "cagr_5y_revenue": 0.08,
    "g_perpetual": 0.02,
    "scenarios": {
      "base": 0.08,
      "bull": 0.12,
      "bear": 0.04
    }
  },
  "margins": {
    "ebit_margin": 0.045,
    "tax_rate": 0.15
  },
  "terminal_value": {
    "method": "perpetual_growth",
    "exit_multiple_ev_ebitda": 6.5
  },
  "metadata": {
    "confidence": "high",
    "source_id": "report_06"
  }
}
```

### QA Completion Check (`qa_completion_check.md`)

Located at `/RESEARCH/[project_name]/09_qa/qa_completion_check.md`.

```markdown
# QA Completion Check

**Date**: [YYYY-MM-DD]
**Status**: PASS / FAIL

## Verification Items

| ID  | Item                         | Status | Notes             |
| --- | ---------------------------- | ------ | ----------------- |
| 1   | Research Contract Objectives | PASS   | All 3 met         |
| 2   | Hypotheses Updated           | PASS   | H1-H5 verified    |
| 3   | Mandatory Files              | PASS   | All present       |
| 4   | DCF Params Valid             | PASS   | JSON schema valid |

## Verdict
READY FOR DELIVERY
```

## Internal Structures

### Industry PR Queue (`_pr_queue/[id].json`)

```json
{
  "id": "uuid",
  "author_ticker": "601668",
  "timestamp": "iso-date",
  "changes": [
    {
      "key": "wacc.beta",
      "old_value": 0.8,
      "new_value": 0.85,
      "reason": "Higher leverage observed in sector leaders"
    }
  ],
  "status": "pending" // pending, merged, rejected
}
```
