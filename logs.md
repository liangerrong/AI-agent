 C:\Users\leo\Desktop\Python\AI agent\temp_pi_mono\packages\ashare-research-agent> cd "C:\Users\leo\Desktop\Python\AI agent\temp_pi_mono"
PS C:\Users\leo\Desktop\Python\AI agent\temp_pi_mono> npx tsx packages/ashare-research-agent/scripts/industry-test.ts
[dotenv@17.3.1] injecting env (7) from ..\.env -- tip: ⚙️  suppress all logs with { quiet: true }
[OK] Loaded .env from C:\Users\leo\Desktop\Python\AI agent\.env

🏗️  最小行业研究测试 (Refactored) — 建筑业
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📊 行业:     建筑业
🏢 公司:     中国建筑(601668), 中国铁建(601186)
📈 研究强度: standard
🤖 模型:     GLM-5 (ZhipuAI)
📁 输出目录: reports/industry-test/
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🔬 Step 1: Industry Research...
[IndustryRunner] Starting per-phase sessions for industry: 建筑业
[IndustryRunner] Industry research completed for: 建筑业
✅ Industry Context Ready: C:\Users\leo\Desktop\Python\AI agent\temp_pi_mono\packages\ashare-research-agent\reports\industry-test\_industry_建筑业

🏢 Step 2: Company Research...

--- Processing 中国建筑 (601668) ---
[CompanyRunner] Starting per-phase sessions for ticker: 601668
[CompanyRunner] Pre-fetch script not found, skipping financial data pre-fetch.
[CompanyRunner] Phase 7: 打包交付（让别人能复核） → model: DeepSeek V3 (Cost-Optimized)
[TokenUsage] Phase 7 Est. Input Tokens: ~3220 (System: 498, Context: 2553, Prompt: 168)
(node:23744) MaxListenersExceededWarning: Possible EventTarget memory leak detected. 11 abort listeners added to [AbortSignal]. MaxListeners is 10. Use events.setMaxListeners() to increase limit
(Use `node --trace-warnings ...` to show where the warning was created)
[CompanyRunner] Phase 8: Self-Check (QA completion verification) → model: GLM-5 (ZhipuAI)
[TokenUsage] Phase 8 Est. Input Tokens: ~5038 (System: 1897, Context: 2966, Prompt: 175)
(node:23744) MaxListenersExceededWarning: Possible EventTarget memory leak detected. 11 abort listeners added to [AbortSignal]. MaxListeners is 10. Use events.setMaxListeners() to increase limit
[CompanyRunner] Research completed for: 601668
✅ Completed: C:\Users\leo\Desktop\Python\AI agent\temp_pi_mono\packages\ashare-research-agent\reports\industry-test\中国建筑_601668

--- Processing 中国铁建 (601186) ---
[CompanyRunner] Starting per-phase sessions for ticker: 601186
[CompanyRunner] Pre-fetch script not found, skipping financial data pre-fetch.
[CompanyRunner] Batch Phases [0,1,1.1,1.5] → model: DeepSeek V3 (Cost-Optimized)
[TokenUsage] Batch[0,1,1.1,1.5] Est. Input Tokens: ~1278
(node:23744) MaxListenersExceededWarning: Possible EventTarget memory leak detected. 11 abort listeners added to [AbortSignal]. MaxListeners is 10. Use events.setMaxListeners() to increase limit
[CompanyRunner] Phase 2: 检索计划 + 初始化 GoT 图谱（把你的"五段论"变成子问题） — Deliverables: `01_research_plan.md`, `02_query_log.csv`, `03_source_catalog.csv` → model: GLM-5 (ZhipuAI)
[TokenUsage] Phase 2 Est. Input Tokens: ~1787 (System: 424, Context: 1153, Prompt: 210)
[CompanyRunner] Phase 3.5: 另类阿尔法挖掘（人工核验专用） → model: GLM-5 (ZhipuAI)
[TokenUsage] Phase 3.5 Est. Input Tokens: ~2182 (System: 503, Context: 1446, Prompt: 233)
(node:23744) MaxListenersExceededWarning: Possible EventTarget memory leak detected. 11 abort listeners added to [AbortSignal]. MaxListeners is 10. Use events.setMaxListeners() to increase limit
[CompanyRunner] Phase 4: 三角验证 + 矛盾处理（GoT GroundTruth） — Deliverables: `05_contradictions_log.md` → model: GLM-5 (ZhipuAI)
[TokenUsage] Phase 4 Est. Input Tokens: ~1846 (System: 367, Context: 1290, Prompt: 190)
[CompanyRunner] Phase 5: 综合写作（把证据变成"可决策研报"） → model: GLM-5 (ZhipuAI)
[TokenUsage] Phase 5 Est. Input Tokens: ~1998 (System: 377, Context: 1451, Prompt: 170)
[CompanyRunner] Phase 6: 质量保证（QA：引用、断言、数字） → model: GLM-5 (ZhipuAI)
[TokenUsage] Phase 6 Est. Input Tokens: ~1421 (System: 311, Context: 940, Prompt: 170)
[CompanyRunner] Phase 7: 打包交付（让别人能复核） → model: DeepSeek V3 (Cost-Optimized)
[TokenUsage] Phase 7 Est. Input Tokens: ~2116 (System: 498, Context: 1449, Prompt: 168)
[CompanyRunner] Phase 8: Self-Check (QA completion verification) → model: GLM-5 (ZhipuAI)
[TokenUsage] Phase 8 Est. Input Tokens: ~3522 (System: 1897, Context: 1449, Prompt: 175)
[CompanyRunner] Research completed for: 601186
✅ Completed: C:\Users\leo\Desktop\Python\AI agent\temp_pi_mono\packages\ashare-research-agent\reports\industry-test\中国铁建_601186