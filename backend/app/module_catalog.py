from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class ModuleMeta:
    module_id: str
    name: str
    short_name: str
    description: str
    optional: bool = False


REQUIRED_SEQUENCE = ["01", "02", "03", "04", "05", "06", "07", "08", "13", "09"]
OPTIONAL_MODULES = ["15"]

MODULE_CATALOG = {
    "01": ModuleMeta("01", "赛前情报与题目画像", "情报画像", "整理比赛背景、风险和首轮策略。"),
    "02": ModuleMeta("02", "问题拆解与变量框架", "问题拆解", "锁定变量、约束、目标函数与评审口径。"),
    "03": ModuleMeta("03", "数据处理与特征工程", "数据处理", "明确数据清洗、EDA 和特征抽取策略。"),
    "04": ModuleMeta("04", "模型选择与实验设计", "模型设计", "给出候选模型矩阵、对比维度和敏感性计划。"),
    "05": ModuleMeta("05", "代码实现与测试闭环", "代码闭环", "生成实现骨架、测试点和优化建议。"),
    "06": ModuleMeta("06", "可视化与结果表达", "结果表达", "规划图表、流程图和展示包。"),
    "07": ModuleMeta("07", "创新点挖掘与量化包装", "创新包装", "提炼创新点并绑定量化收益。"),
    "08": ModuleMeta("08", "论文初稿生成", "论文初稿", "把前序输出组装为论文草稿。"),
    "09": ModuleMeta("09", "论文评分与迭代建议", "评分迭代", "生成评审视角评分与下一轮改进清单。"),
    "13": ModuleMeta("13", "多模型协作评审", "多模型评审", "快速模式做单次审阅，高质量模式触发多 Agent Review。"),
    "15": ModuleMeta("15", "答辩准备", "答辩准备", "生成答辩提纲、话术和常见问答。", optional=True),
}


def get_next_required_module(module_id: str) -> str | None:
    try:
        position = REQUIRED_SEQUENCE.index(module_id)
    except ValueError:
        return REQUIRED_SEQUENCE[0]

    if position + 1 >= len(REQUIRED_SEQUENCE):
        return None
    return REQUIRED_SEQUENCE[position + 1]
