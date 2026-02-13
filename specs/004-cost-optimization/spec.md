# Feature Spec: Agent Cost Optimization

> Created: 2026-02-18 | Status: Draft

## 1. Background & Problem

当前研究 Agent 在一次完整的行业/公司研究中，使用 **单一 LLM 会话** 贯穿所有 Phase。随着 Phase 推进，上下文窗口呈 **O(n²)** 增长（每个 Phase 的搜索结果、生成文档、工具调用全部累积）。这导致：

1. **成本爆炸**: 行业研究 9 个 Phase，累计上下文可达 250K+ tokens，每次 API 调用都需为全部历史付费
2. **不必要的搜索**: Agent 使用 search 工具获取可通过本地 API (akshare) 直接获得的财务数据，每次搜索结果 5-20KB 塞入上下文
3. **模型未分层**: 数据收集类 Phase（简单搜索和格式化）使用与分析推理类 Phase（DCF 建模、竞争分析）相同的昂贵模型
4. **提示词冗余**: 发送完整协议文档（~5K tokens）作为 System Prompt，但 Agent 在 Phase 3 时并不需要 Phase 0 的指令

**成本估算**（Claude Sonnet, 一次行业+2公司研究）:
- 当前: ~$20-30
- 目标: ~$1.50-3.00 (**降低 85-90%**)

## 2. Goals

1. **Per-Phase Session Reset**: 每个 Phase 创建新 LLM 会话，仅注入必要上下文
2. **Financial Data Pre-fetch**: 用 akshare Python 脚本在研究前批量拉取结构化财务数据
3. **Model Tiering**: 数据收集 Phase 用低价模型，分析推理 Phase 用高能力模型
4. **Prompt Slicing**: 仅发送当前 Phase 相关的协议片段
5. **Output Budget**: 为每个 Phase 设置 token 输出上限

## 3. User Scenarios

### US1: Per-Phase Session Reset (P1 - Critical)
**用户角色**: 研究流程自动化系统  
**场景**: 执行一次完整的行业研究（9个阶段）  
**期望行为**:
- 每个 Phase 开始时自动创建全新 session
- Phase N 的 session 仅包含: Phase-specific system prompt + task.md + 前一 Phase 关键交付物
- Phase 间不累积上下文，每个 Phase 成本恒定（~10-30K tokens）
- 中断后可从最后一个完整 Phase 恢复

**验收标准**:
- 每个 Phase 的 input token 数 < 50K（当前 Phase 6 可达 200K+）
- 最终研究产出质量不低于当前水平（通过 Self-Check Phase 验证）

### US2: Financial Data Pre-fetch (P1 - Critical)
**用户角色**: 研究流程自动化系统  
**场景**: 对公司 601668 执行深度研究前  
**期望行为**:
- `CompanyRunner` 在 Phase 0 前自动运行 `prefetch_financial_data.py`
- 数据保存为 `{companyDir}/prefetched_financial_data.json`
- Phase prompt 中包含 `"基础财务数据已保存至 {path}，请使用 read 工具读取"`
- Agent 不再为可从 akshare 获取的数据使用 search 工具

**验收标准**:
- 每次公司研究减少 3-5 次 search 工具调用
- 预抓取数据包含: 年度财务摘要、财务指标、资产负债表、估值指标、价格历史

### US3: Model Tiering (P2 - Important)
**用户角色**: 研究流程管理员  
**场景**: 配置不同 Phase 使用不同模型  
**期望行为**:
- 通过 `PhaseModelConfig` 映射 Phase 类型到模型
- 数据收集 Phase (0-2) → DeepSeek V3 ($0.27/M input)
- 分析推理 Phase (3-5) → DeepSeek R1 或 Claude ($0.55-$3/M input)
- QA Phase (6+) → DeepSeek V3
- 日志清晰显示每个 Phase 使用的模型

**验收标准**:
- 数据收集 Phase 使用低价模型，分析 Phase 使用高能力模型
- 可通过配置覆盖默认模型分配

### US4: Prompt Slicing (P2 - Important)
**用户角色**: 研究流程自动化系统  
**场景**: Phase 3 执行时  
**期望行为**:
- System Prompt 仅包含 Phase 3 相关的协议片段（而非完整 144 行）
- 全局规则（如"使用中文写作"）保留
- Phase-specific 指令从协议中按需提取

**验收标准**:
- 每个 Phase 的 System Prompt < 2K tokens（当前 ~5K）

### US5: Output Budget (P3 - Nice-to-have)
**用户角色**: 研究流程自动化系统  
**场景**: Agent 生成交付物文档  
**期望行为**:
- 每个 Phase 的 output tokens 有上限
- 通过 phase prompt 中的 word count 指令约束
- QA 和 Self-Check Phase 严格限制输出  

**验收标准**:
- 平均 output tokens 降低 30-50%

## 4. Functional Requirements

### FR1: Session-per-Phase Architecture
- `IndustryRunner.run()` 和 `CompanyRunner.run()` 在 Phase 循环内部（而非外部）调用 `createAgentSession()`
- 新 session 注入: (1) Phase-specific system prompt, (2) task.md 当前状态, (3) 上一 Phase 关键交付物内容
- Session 创建后发送单个 phase prompt; 执行完毕后 session 丢弃
- 保留 retry 逻辑（deliverable 缺失时重新 prompt）

### FR2: Financial Data Pre-fetch Script
- 新建 `scripts/prefetch_financial_data.py`，基于现有 `akshare_bridge.py` 扩展
- 接口: `python prefetch_financial_data.py --code 601668 --output /path/to/company/dir`
- 输出: `prefetched_financial_data.json`（合并 financials + valuation + price 数据）
- `CompanyRunner` 在 phase loop 前调用此脚本（via `child_process.execSync`）

### FR3: Model Tiering Configuration
- 新建 `src/core/research/runner/phase-model-config.ts`
- 提供 `getModelForPhase(phaseNumber, protocolType)` 函数
- 默认映射 hardcode，可通过环境变量 `PHASE_MODEL_OVERRIDE` 覆盖
- Runner 在每个 Phase 的 session 创建时使用对应模型

### FR4: Protocol Prompt Slicing
- `ResearchProtocol` 新增 `getPhaseSystemPrompt(phaseNumber)` 方法
- 返回: 全局规则 + 当前 Phase 的具体指令
- Runner 使用此方法替代 `getSystemPrompt()`

### FR5: Output Budget Injection
- Phase prompt 模板中增加 word count 限制指令
- 通过 `PhaseModelConfig` 中的 `maxOutputTokens` 字段传入

## 5. Success Criteria

1. 单次行业研究（9 Phase）总 token 成本降低 **>80%**
2. 单次公司研究（12 Phase）总 token 成本降低 **>80%**
3. 研究产出质量通过 Self-Check Phase 验证（PASS）
4. 预抓取财务数据准确性 100%（与 akshare 直接查询结果一致）
5. 中断恢复功能正常工作（从上次完成的 Phase 继续）

## 6. Scope Boundaries

**In Scope**:
- IndustryRunner 和 CompanyRunner 的 session 生命周期重构
- Python 预抓取脚本
- 模型分层配置
- 协议提示词拆分

**Out of Scope**:
- SDK 核心代码修改（`agent-session.ts`, `sdk.ts` 不改动）
- Compaction 逻辑修改
- 新增 LLM provider 支持
- UI/交互模式修改

## 7. Assumptions

- DeepSeek API 和 Anthropic API 兼容性已在 `model-config.ts` 中验证
- akshare 库在目标环境已安装（`pip install akshare pandas`）
- 研究协议文档（`Industry Research.md`, `Deep Research.md`）格式稳定
- Phase 间关键上下文可通过文件传递（无需 LLM 记忆）
