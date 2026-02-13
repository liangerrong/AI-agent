# DCF 参数来源系统性分类

## 总览

| 参数                         | 已有数据     | 行业判断            | 公司判断           |
| ---------------------------- | ------------ | ------------------- | ------------------ |
| `base_revenue`               | ✅ 财报       |                     |                    |
| `shares_outstanding`         | ✅ 财报       |                     |                    |
| `net_debt`                   | ✅ 财报       |                     |                    |
| `current_price`              | ✅ 市场       |                     |                    |
| `minority_interest`          | ✅ 财报       |                     |                    |
| `tax_rate`                   | ✅ 财报均值   |                     | ⚡ 税改风险         |
| `cost_of_debt (Kd)`          | ✅ 财报当前值 |                     | ⚡ 再融资利率预测   |
| `beta`                       | ✅ 历史回归   |                     | ⚡ 业务转型后会变   |
| `risk_free_rate (Rf)`        | ✅ 当前国债   | ⚡ 未来利率周期判断  |                    |
| `equity_risk_premium`        | ✅ Damodaran  | ⚡ 宏观风险偏好      |                    |
| `capital_structure (D/E)`    | ✅ 当前财报   |                     | ⚡ 管理层杠杆策略   |
| `wacc` (合成)                | —            | ⚡ 宏观利率方向      | ⚡ 公司风险结构     |
| `terminal_growth_rate`       | —            | ✅ 行业长期锚定      | ⚡ 公司护城河溢价   |
| `revenue_growth_rates[]`     | —            | ✅ 行业 TAM/CAGR     | ✅ 份额/产品/执行力 |
| `target_operating_margins[]` | —            | ✅ 行业均值/竞争格局 | ✅ 规模效应/定价权  |
| `capex_to_revenue`           | —            | ✅ 行业资产重度      | ✅ 公司扩张阶段     |
| `depreciation_to_revenue`    | —            | ✅ 行业资产周转      | ✅ 历史Capex累积    |
| `nwc_change_to_revenue`      | —            | ✅ 行业账期结构      | ✅ 公司谈判能力     |

> ⚡ = 该维度有预测成分但非唯一来源

---

## 分类详述

### 第一类：纯已有数据（直接从财报/市场读取）

这些参数**没有预测成分**，在模型运行前由数据管道注入：

```
base_revenue          ← TTM 营收
shares_outstanding    ← 最新财报
net_debt              ← 总债务 - 现金
current_price         ← 实时市场价
minority_interest     ← 合并报表
tax_rate              ← 近3年有效税率均值
cost_of_debt          ← 利息费用 / 平均有息负债
beta                  ← 过去2-5年周收益率回归
risk_free_rate        ← 当前10年期国债收益率
equity_risk_premium   ← Damodaran 当年数据
```

---

### 第二类：行业判断主导

LLM 在**行业研究阶段**确定，作为基准值写入 `03_dcf_parameters.md`，供公司研究阶段参考：

**`terminal_growth_rate`**
- 锚定于行业所在经济体长期名义 GDP 增速
- 成熟行业取低值（2-2.5%），结构性增长行业可适当上浮
- 硬约束：不得超过 WACC

**`revenue_growth_rates` 的行业基准部分**
- 行业 TAM 扩张速度
- 行业历史 CAGR
- 渗透率曲线所处阶段

**`target_operating_margins` 的行业基准部分**
- 行业平均 EBIT Margin（同业中位数）
- 竞争格局决定的利润率天花板
- 原材料/劳动力成本周期

**`capex_to_revenue` 的行业基准**
- 轻资产（软件 ~3-5%）vs 重资产（半导体 ~20-30%）
- 行业当前资本支出周期

**`nwc_change_to_revenue` 的行业基准**
- 行业典型现金转换周期（CCC）
- B2B vs B2C 的账期结构差异

---

### 第三类：公司判断主导

LLM 在**公司研究阶段**，在行业基准基础上做出公司特定调整：

**`revenue_growth_rates` 的公司调整**
- 市场份额趋势（扩张 → 高于行业，收缩 → 折价）
- 新产品线/新市场进入时间表
- 管理层 Guidance 可信度

**`target_operating_margins` 的公司调整**
- 规模效应强度（固定成本占比）
- 定价权（品牌/专利/转换成本）
- 管理层降本路线图可信度

**`depreciation_to_revenue`**
- 历史 D&A/Revenue 作为起点
- 结合未来 Capex 强度和资产使用寿命预测
- 扩张期：D&A 滞后于 Capex 增长，比率阶段性偏低

**`capex_to_revenue` 的公司调整**
- 维护性 vs 增长性 Capex 拆分
- 管理层资本配置战略

**`nwc_change_to_revenue` 的公司调整**
- 对供应商/客户的议价能力
- 库存管理效率（JIT vs 传统）

---

### 第四类：双层锚定参数（已有数据 + 预测调整）

这类参数**最复杂**，有客观锚点但也有真实的预测成分：

```
当前可观测锚点 + LLM 给出调整方向和幅度 → 最终预测值
```

**`wacc`**
```
锚点：WACCEngine 用当前市场数据计算基准值
            ↓
行业判断：宏观利率周期方向（Rf 未来走势）
            ↓  
公司判断：业务转型是否改变 Beta；
          管理层是否主动调整资本结构
            ↓
输出：基准 WACC ± 调整幅度（如 ±25-50bp）
```

---

## 数据流架构建议

```
数据管道（客观）          行业研究（LLM）          公司研究（LLM）
      │                       │                        │
      ▼                       ▼                        ▼
BaseFinancials          行业基准参数              公司特定调整
  base_revenue          terminal_growth         revenue_growth[]
  net_debt              industry_margins        operating_margins[]  
  shares_outstanding    industry_capex          company_capex
  tax_rate              industry_nwc            company_nwc
  beta (历史)           wacc_adjustment         wacc_adjustment
  rf_rate (当前)              │                        │
  erp (Damodaran)            └────────────────────────┘
  cost_of_debt                                  ▼
      │                              [ticker]_dcf_parameters.json
      └──────────────────────────────────────► DCFEngine.calculate()
```

**核心原则：** 已有数据由管道保证精确性，行业/公司判断由 LLM 负责推理，两者在 `DCFEngine` 处汇合，数学计算完全脱离 LLM。