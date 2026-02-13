
interface ResearchAgentContract {
    /**
     * Research a single stock ticker.
     * 1. Read 'knowledge/INDUSTRY.md' (if exists).
     * 2. Fetch financials via AkShare.
     * 3. Web Search for qualitative data.
     * 4. Synthesize report (Markdown).
     * 5. Generate DCF Valuation (JSON).
     * 6. Suggest updates to Industry Knowledge (PR).
     */
    researchStock(ticker: string): Promise<ResearchResult>;

    /**
     * Batch research an entire industry.
     * 1. Find tickers for industry (via AkShare).
     * 2. Iterate research per ticker.
     * 3. Aggregate findings into 'knowledge/INDUSTRY.md'.
     */
    researchIndustry(industryName: string): Promise<BatchResearchResult>;
}

interface TradingAgentContract {
    /**
     * Execute trading logic based on research.
     * 1. Load portfolio state.
     * 2. Load latest valuation metrics for holdings/watch list.
     * 3. Calculate decisions (Buy/Sell/Hold).
     * 4. Update portfolio state.
     */
    runTradingCycle(portfolioPath: string): Promise<TradingResult>;
}

interface EventMonitorContract {
    /**
     * Check monitored conditions.
     * 1. Load active monitoring tasks.
     * 2. Fetch current values (Price, News Sentiment).
     * 3. Evaluate conditions (Thresholds).
     * 4. Trigger alerts if breached.
     */
    checkRisks(tasksPath: string): Promise<MonitorResult>;
}

export type { ResearchAgentContract, TradingAgentContract, EventMonitorContract };
