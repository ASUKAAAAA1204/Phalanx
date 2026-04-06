# AI参赛助手 - 核心主文件
项目ID: phalanx-ai-contest
当前步骤: 01
最后修改时间: 2026-04-06T00:00:00+00:00

## 全局变量表
```json
{
  "project_id": "phalanx-ai-contest",
  "last_modified_at": "2026-04-06T00:00:00+00:00",
  "contest_profile": {
    "contest_name": "2026 数学建模竞赛",
    "contest_track": "赛道 A / 待定",
    "workspace_title": "AI参赛助手 Web平台"
  },
  "workflow": {
    "current_step": "01",
    "selected_module": "01",
    "last_completed_module": null,
    "mode": "quick",
    "auto_run_armed": false,
    "required_sequence": ["01", "02", "03", "04", "05", "06", "07", "08", "13", "09"],
    "optional_modules": ["15"]
  },
  "global_variables": {},
  "assumptions": [
    "主流程必须严格按 01 → 02 → 03 → 04 → 05 → 06 → 07 → 08 → 13 → 09 执行。",
    "所有结果都以 contest_main.md 为唯一持久化数据源。",
    "任何模块修改都必须先保存，再允许继续下一步。"
  ],
  "innovation_points": [
    "单文件主脊柱设计，降低跨模块上下文漂移。",
    "自动执行每步即停，保留人工检查与纠错权。",
    "默认快速模式控制 token，高质量模式只在评审时扩展。"
  ],
  "modules": {
    "01": {"module_id": "01", "name": "赛前情报与题目画像", "short_name": "情报画像", "description": "整理比赛背景、风险和首轮策略。", "optional": false, "status": "idle", "summary": "等待执行。", "content": "", "thought_brief": "等待执行。", "thought_detail": "", "updated_at": null},
    "02": {"module_id": "02", "name": "问题拆解与变量框架", "short_name": "问题拆解", "description": "锁定变量、约束、目标函数与评审口径。", "optional": false, "status": "idle", "summary": "等待执行。", "content": "", "thought_brief": "等待执行。", "thought_detail": "", "updated_at": null},
    "03": {"module_id": "03", "name": "数据处理与特征工程", "short_name": "数据处理", "description": "明确数据清洗、EDA 和特征抽取策略。", "optional": false, "status": "idle", "summary": "等待执行。", "content": "", "thought_brief": "等待执行。", "thought_detail": "", "updated_at": null},
    "04": {"module_id": "04", "name": "模型选择与实验设计", "short_name": "模型设计", "description": "给出候选模型矩阵、对比维度和敏感性计划。", "optional": false, "status": "idle", "summary": "等待执行。", "content": "", "thought_brief": "等待执行。", "thought_detail": "", "updated_at": null},
    "05": {"module_id": "05", "name": "代码实现与测试闭环", "short_name": "代码闭环", "description": "生成实现骨架、测试点和优化建议。", "optional": false, "status": "idle", "summary": "等待执行。", "content": "", "thought_brief": "等待执行。", "thought_detail": "", "updated_at": null},
    "06": {"module_id": "06", "name": "可视化与结果表达", "short_name": "结果表达", "description": "规划图表、流程图和展示包。", "optional": false, "status": "idle", "summary": "等待执行。", "content": "", "thought_brief": "等待执行。", "thought_detail": "", "updated_at": null},
    "07": {"module_id": "07", "name": "创新点挖掘与量化包装", "short_name": "创新包装", "description": "提炼创新点并绑定量化收益。", "optional": false, "status": "idle", "summary": "等待执行。", "content": "", "thought_brief": "等待执行。", "thought_detail": "", "updated_at": null},
    "08": {"module_id": "08", "name": "论文初稿生成", "short_name": "论文初稿", "description": "把前序输出组装为论文草稿。", "optional": false, "status": "idle", "summary": "等待执行。", "content": "", "thought_brief": "等待执行。", "thought_detail": "", "updated_at": null},
    "09": {"module_id": "09", "name": "论文评分与迭代建议", "short_name": "评分迭代", "description": "生成评审视角评分与下一轮改进清单。", "optional": false, "status": "idle", "summary": "等待执行。", "content": "", "thought_brief": "等待执行。", "thought_detail": "", "updated_at": null},
    "13": {"module_id": "13", "name": "多模型协作评审", "short_name": "多模型评审", "description": "快速模式做单次审阅，高质量模式触发多 Agent Review。", "optional": false, "status": "idle", "summary": "等待执行。", "content": "", "thought_brief": "等待执行。", "thought_detail": "", "updated_at": null},
    "15": {"module_id": "15", "name": "答辩准备", "short_name": "答辩准备", "description": "生成答辩提纲、话术和常见问答。", "optional": true, "status": "optional", "summary": "等待执行。", "content": "", "thought_brief": "等待执行。", "thought_detail": "", "updated_at": null}
  },
  "paper_content": "",
  "history": ["2026-04-06T00:00:00+00:00 系统初始化主文件。"],
  "access": {
    "users": [],
    "invites": [
      {"code": "phalanx-admin-2026", "role": "admin", "label": "系统初始管理员邀请码", "created_by": "system", "created_at": "2026-04-06T00:00:00+00:00", "active": true, "uses": 0}
    ]
  },
  "model_configs": {
    "01": {"provider": "mock", "model": "gemini-2.5-flash-lite", "base_url": null, "temperature": 0.2},
    "02": {"provider": "mock", "model": "gemini-2.5-flash-lite", "base_url": null, "temperature": 0.2},
    "03": {"provider": "mock", "model": "gemini-2.5-flash-lite", "base_url": null, "temperature": 0.2},
    "04": {"provider": "mock", "model": "gemini-2.5-flash-lite", "base_url": null, "temperature": 0.2},
    "05": {"provider": "mock", "model": "gemini-2.5-flash-lite", "base_url": null, "temperature": 0.2},
    "06": {"provider": "mock", "model": "gemini-2.5-flash-lite", "base_url": null, "temperature": 0.2},
    "07": {"provider": "mock", "model": "gemini-2.5-flash-lite", "base_url": null, "temperature": 0.2},
    "08": {"provider": "mock", "model": "gemini-2.5-flash-lite", "base_url": null, "temperature": 0.2},
    "09": {"provider": "mock", "model": "gemini-2.5-flash-lite", "base_url": null, "temperature": 0.2},
    "13": {"provider": "mock", "model": "gemini-2.5-flash-lite", "base_url": null, "temperature": 0.2},
    "15": {"provider": "mock", "model": "gemini-2.5-flash-lite", "base_url": null, "temperature": 0.2}
  }
}
```

## 核心假设列表
- 主流程必须严格按 01 → 02 → 03 → 04 → 05 → 06 → 07 → 08 → 13 → 09 执行。
- 所有结果都以 contest_main.md 为唯一持久化数据源。
- 任何模块修改都必须先保存，再允许继续下一步。

## 创新点与量化描述
- 单文件主脊柱设计，降低跨模块上下文漂移。
- 自动执行每步即停，保留人工检查与纠错权。
- 默认快速模式控制 token，高质量模式只在评审时扩展。

## 各模块输出摘要
- Module-01: 等待执行。
- Module-02: 等待执行。
- Module-03: 等待执行。
- Module-04: 等待执行。
- Module-05: 等待执行。
- Module-06: 等待执行。
- Module-07: 等待执行。
- Module-08: 等待执行。
- Module-13: 等待执行。
- Module-09: 等待执行。
- Module-15: 等待执行。

## 完整论文内容
尚未生成论文内容。

## 修改历史（最近5条）
- 2026-04-06T00:00:00+00:00 系统初始化主文件。

## 各模块完整内容
### Module-01
等待执行。

### Module-02
等待执行。

### Module-03
等待执行。

### Module-04
等待执行。

### Module-05
等待执行。

### Module-06
等待执行。

### Module-07
等待执行。

### Module-08
等待执行。

### Module-13
等待执行。

### Module-09
等待执行。

### Module-15
等待执行。
