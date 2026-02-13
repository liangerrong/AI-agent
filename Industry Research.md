# Industry Research Protocol

## Core Objective

Perform a comprehensive analysis of the target industry to generate an **Industry Parameter Template**. This template serves as the foundation for subsequent company-specific research, ensuring consistency and efficiency.

When the user inputs **"Industry Research [Industry Name]"**, this protocol is automatically executed.

## Deliverables

All outputs must be written to: `/RESEARCH/_industry_[IndustryName]/`

The core output is **`03_dcf_parameters.md`**, which provides industry-wide assumptions for DCF valuation (WACC, Growth Rates, Margins, etc.).

## Execution Rules

1.  **Strict Phase Execution**: Follow the phases strictly. Do not skip phases unless instructed.
2.  **No Company Bias**: Focus on the **industry structure**, not specific companies. Use "Representative Companies" only for statistical aggregations (medians/quartiles).
3.  **Data Quality**: All parameters must be backed by evidence. If a parameter is uncertain, mark it with low confidence.
4.  **Auditable**: Every artifact must be traceable.

---

# Phase 0: Industry Scope & Definition

**Objective**: Define the boundaries of the industry, select representative companies, and set the research parameters.

**Tasks**:
1.  **Define Industry**: Use standard classification (GICS/SW/CSRC).
2.  **Scope**: What is included/excluded?
3.  **Geography**: Target region (e.g., China Mainland, Global).
4.  **Representative Companies**: Select 3-10 companies that best represent the industry.
5.  **Time Window**: Historical (e.g., past 5 years) and Forecast (e.g., next 3 years).

**Pass Criteria**:
-   Clear industry definition.
-   List of ticker/names for representative companies.

**Deliverable**:
- `00_industry_scope.md`

---

# Phase 1: Industry Structure Analysis

**Objective**: Analyze the supply and demand dynamics, life cycle, and regulatory environment.

**Key Questions**:
1.  **Life Cycle**: Growth, Intro, Mature, Decline?
2.  **Supply**: Concentration (CR5), Barriers to Entry, Business Models.
3.  **Demand**: Drivers, Cyclicality, Elasticity.
4.  **Pricing**: Who has pricing power? Trends?
5.  **Regulation**: Key policies, constraints, future direction.
6.  **Technology**: Disruption risks, substitution.

**Deliverable**:
- `01_industry_structure.md`

---

# Phase 2: Financial Characteristics

**Objective**: Extract financial "anchors" from the representative companies. This provides the baseline for company comparison.

**Tasks**:
1.  **Aggregated Metrics**: Calculate Median/Quartiles for:
    -   Gross Margin, EBIT Margin, Net Margin
    -   ROE, ROA
    -   Asset Liability Ratio, Effective Tax Rate
    -   CapEx/Revenue, D&A/Revenue, NWC/Revenue
2.  **Special Adjustments**: Identify industry-specific metrics (e.g., for Banks: NIM; for SaaS: Rule of 40).
3.  **Format**: Present all aggregated metrics as Markdown tables within `02_industry_financials.md`.
    Do NOT create a separate CSV file.

**Deliverable**:
- `02_industry_financials.md`

---

# Phase 3: DCF Parameter Derivation

**Objective**: Derive the shared assumptions for Discounted Cash Flow models. This is the **most critical** step.

**Parameters Required**:
1.  **Discount Rate (WACC)**:
    -   Rf (Risk-free rate)
    -   Beta (Industry unlevered/levered)
    -   ERP (Equity Risk Premium)
    -   Kd (Cost of Debt)
    -   Target D/E Ratio
2.  **Growth Assumptions**:
    -   Short-term (CAGR 3-5y) -> Base/Bull/Bear scenarios.
    -   Terminal Growth (g) -> Rationale (GDP/Inflation?).
3.  **Margin Trajectory**:
    -   Long-term steady state margins.
4.  **Terminal Value**:
    -   Method selection (Exit Multiple vs Perpetuity).
    -   Exit Multiple ranges (EV/EBITDA, PE).

**Deliverable**:
- `03_dcf_parameters.md`

---

# Phase 4: Competition & Tiering

**Objective**: Map the competitive landscape and categorize companies.

**Tasks**:
1.  **Competitive Landscape**: Porter's Five Forces (Industry level).
2.  **Tiering**: Group companies into Tiers (T1/T2/T3) based on size, competitive position, or business model.
3.  **Attributes**: Define what characterizes each tier (e.g., T1 has cost leadership, T2 is niche).

**Deliverable**:
- `04_competition_tiering.md`

---

# Phase 5: Company Research Guide

**Objective**: Create a "Slimming Guide" for subsequent company research.

**Content**:
-   **Direct Inheritance**: What can be copied from the Industry Template? (e.g., WACC, Industry Growth).
-   **Focus Areas**: What MUST be analyzed per company? (e.g., Alpha growth, specific risks, execution capability).

**Deliverable**:
- `05_company_research_guide.md`

---

# Phase 6: Quality Assurance

**Objective**: Verify the integrity and consistency of the industry research.

**Checklist**:
-   [ ] Are all DCF parameters present and justified?
-   [ ] Are sources cited?
-   [ ] Is the logic consistent (e.g., High growth + Low risk = Contradiction)?
-   [ ] Are representative companies truly representative?

**Deliverable**:
- `06_qa_report.md`

