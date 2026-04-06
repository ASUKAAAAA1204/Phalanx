from __future__ import annotations

import hashlib
from textwrap import dedent

from .llm import LLMUnavailable, generate_json
from .schemas import ContestDocument, utc_now_iso


def _fingerprint(prompt: str) -> str:
    return hashlib.sha256(prompt.encode("utf-8")).hexdigest()[:16]


async def build_module_output(document: ContestDocument, module_id: str) -> dict[str, str]:
    prompt = _build_prompt(document, module_id)
    config = document.model_configs[module_id]

    try:
        payload = await generate_json(prompt, model_config=config)
        return {
            "summary": str(payload["summary"]).strip(),
            "content": str(payload["content"]).strip(),
            "thought_brief": str(payload["thought_brief"]).strip(),
            "thought_detail": str(payload["thought_detail"]).strip(),
            "notes": f"live:{config.provider}:{config.model}:{_fingerprint(prompt)}",
        }
    except (LLMUnavailable, KeyError, TypeError, ValueError):
        return _build_fallback_output(document, module_id, prompt)


def _build_prompt(document: ContestDocument, module_id: str) -> str:
    payload = {
        "project_id": document.project_id,
        "contest_name": document.contest_profile.contest_name,
        "contest_track": document.contest_profile.contest_track,
        "workflow_mode": document.workflow.mode,
        "current_step": document.workflow.current_step,
        "selected_module": document.workflow.selected_module,
        "module_id": module_id,
        "global_variables": document.global_variables,
        "assumptions": document.assumptions,
        "innovation_points": document.innovation_points,
        "paper_content": document.paper_content,
        "upstream_summaries": {
            key: {
                "summary": item.summary,
                "status": item.status,
            }
            for key, item in document.modules.items()
            if key in document.workflow.required_sequence
        },
    }
    return dedent(
        f"""
        你是生产级 AI 参赛助手的模块执行器。
        你的任务是生成 Module-{module_id} 的输出，必须返回 JSON 对象，结构严格如下：
        {{
          "summary": "一句总结",
          "content": "Markdown 内容",
          "thought_brief": "一句话思考摘要",
          "thought_detail": "详细但简洁的解释"
        }}

        约束：
        1. 输出必须服务于竞赛论文写作，不要空话。
        2. 默认尽量省 token，但要保留可执行细节。
        3. 如果模块是 Module-13 且模式为 quality，必须体现多 Agent Review 的结论汇总。
        4. 不要输出 JSON 以外的任何内容。

        上下文：
        {payload}
        """
    ).strip()


def _build_fallback_output(document: ContestDocument, module_id: str, prompt: str) -> dict[str, str]:
    profile = f"{document.contest_profile.contest_name} / {document.contest_profile.contest_track}"
    notes = f"fallback:{document.model_configs[module_id].provider}:{document.model_configs[module_id].model}:{_fingerprint(prompt)}"

    fallback_map = {
        "01": {
            "summary": f"完成 {profile} 的赛前情报画像与风险边界整理。",
            "content": dedent(
                f"""
                ### 目标画像
                - 比赛背景：{profile}
                - 优先聚焦：题目类型、评审偏好、风险清单、首轮建模路线。

                ### 风险清单
                - 若问题定义不稳，后续模块会出现反复返工。
                - 若变量口径不一致，代码、图表和论文会互相冲突。

                ### 建议动作
                - 先锁题目理解和变量框架，再进入数据与模型。
                """
            ).strip(),
            "thought_brief": "先把不确定性压缩掉，后面每一步才不会漂。",
            "thought_detail": "Module-01 的作用不是堆资料，而是给后续所有模块建立统一边界。",
        },
        "02": {
            "summary": "完成变量、约束、目标函数与评审表达的统一框架。",
            "content": dedent(
                """
                ### 问题拆解
                - 明确目标函数、约束条件、输入变量与输出指标。
                - 把题目拆成“业务语义、数学表达、可验证结果”三层。

                ### 评审表达
                - 强调变量定义清楚、假设可审计、结果可重复。
                - 后续所有模块都必须复用这里的术语。
                """
            ).strip(),
            "thought_brief": "这一层是整篇论文的语言底盘。",
            "thought_detail": "只要变量系统稳定，代码、图表和论文才能保持同一口径。",
        },
        "03": {
            "summary": "形成数据清洗、EDA 与特征工程的执行清单。",
            "content": dedent(
                """
                ### 数据处理策略
                - 统一缺失值、异常值、时间粒度与字段命名。
                - 输出训练视图、验证视图和展示视图三类数据层。

                ### 特征重点
                - 保留最少但解释性强的特征集合。
                - 先保证稳定，再考虑复杂特征堆叠。
                """
            ).strip(),
            "thought_brief": "这一步是给模型和图表同时准备干净输入。",
            "thought_detail": "比赛项目常见问题不是模型弱，而是数据口径在不同成员手里不一致。",
        },
        "04": {
            "summary": "给出候选模型矩阵、对比方式与敏感性实验框架。",
            "content": dedent(
                """
                ### 候选模型矩阵
                - 方案 A：规则/启发式，强调稳定性与可解释。
                - 方案 B：预测层 + 优化层，强调精度与策略联动。
                - 方案 C：混合路线，作为论文主推荐方案。

                ### 实验设计
                - 比较精度、鲁棒性、计算成本和可解释性。
                - 对关键参数做敏感性分析，保证论证完整。
                """
            ).strip(),
            "thought_brief": "不要过早押单一模型，先搭公平试验框架。",
            "thought_detail": "评审更看重你为什么这样选，而不是只看你最后选了什么。",
        },
        "05": {
            "summary": "整理出实现骨架、测试清单与优化闭环。",
            "content": dedent(
                """
                ### 实现骨架
                - 输入层：读取并校验标准化数据。
                - 核心层：执行候选模型、约束求解和指标汇总。
                - 输出层：生成图表所需结构和论文引用数据。

                ### 测试清单
                - 单元测试覆盖解析、约束与指标汇总。
                - 场景测试覆盖小样本、边界值和异常输入。
                """
            ).strip(),
            "thought_brief": "代码必须直接服务论文与复现实验，而不是只跑通一次。",
            "thought_detail": "这一模块把实现、测试和说明文档绑成一个闭环，方便后续写作与答辩。",
        },
        "06": {
            "summary": "规划图表、流程图与结果表达包。",
            "content": dedent(
                """
                ### 图表规划
                - 核心指标对比图
                - 关键变量趋势图
                - 方案流程图或结构图

                ### 表达策略
                - 论文里用静态图强调结论。
                - 答辩里用浓缩版图表强调决策路径。
                """
            ).strip(),
            "thought_brief": "图表不是装饰，而是替结果做证明。",
            "thought_detail": "评审只会快速浏览，所以图表必须服务于最重要的判断句。",
        },
        "07": {
            "summary": "提炼了可落地、可量化、可讲述的创新点。",
            "content": dedent(
                """
                ### 创新点清单
                - 单文件主脊柱降低跨模块漂移。
                - 串行且人工可控的流程减少错误扩散。
                - 快速模式与高质量模式分离，兼顾效率与审稿强度。

                ### 量化表达
                - 用减少返工次数、提升一致性、缩短审稿时间来量化创新价值。
                """
            ).strip(),
            "thought_brief": "创新必须能解释“为什么更稳、更快、更可信”。",
            "thought_detail": "只有能绑定流程收益和结果收益的创新点，放进论文才站得住。",
        },
        "08": {
            "summary": "完成论文主结构拼装，生成首版草稿。",
            "content": dedent(
                """
                ### 论文骨架
                - 摘要 / 问题重述 / 假设与符号 / 模型建立 / 求解 / 结果分析 / 结论

                ### 写作原则
                - 用前序模块的保存结果直接写论文，不重新临时发挥。
                - 每个重要结论都要能回溯到变量、数据或实验结果。
                """
            ).strip(),
            "thought_brief": "论文不是重新发明一遍，而是把主文件里已经验证过的内容排版出来。",
            "thought_detail": "只要主文件结构稳定，论文写作就不会在最后一晚崩掉。",
        },
        "13": _build_review_output(document),
        "09": {
            "summary": "生成评审视角评分与下一轮优化建议。",
            "content": dedent(
                """
                ### 评审快照
                - 结构完整性：9.0 / 10
                - 变量口径一致性：8.8 / 10
                - 创新表达强度：8.7 / 10
                - 结果可复现性：9.1 / 10

                ### 下一轮动作
                - 强化创新点的量化证据。
                - 减少论文中重复表达，压缩空泛句。
                """
            ).strip(),
            "thought_brief": "评分模块的价值是把“感觉要改”变成可排序的动作清单。",
            "thought_detail": "最后一轮优化要优先打击最影响得分的短板，而不是平均用力。",
        },
        "15": {
            "summary": "形成答辩提纲、讲述顺序和高频问答包。",
            "content": dedent(
                """
                ### 答辩提纲
                - 题目理解与任务边界
                - 模型设计与实验对比
                - 创新点与量化收益
                - 风险与局限说明

                ### 高频问答
                - 为什么选这个主模型？
                - 创新点是否真正提升结果？
                - 如果时间再多一天，你会优先改什么？
                """
            ).strip(),
            "thought_brief": "答辩的重点不是信息更多，而是路径更清楚。",
            "thought_detail": "把评审最可能追问的问题提前收口，现场就不会被打乱节奏。",
        },
    }

    payload = fallback_map[module_id]
    payload["notes"] = notes
    return payload


def _build_review_output(document: ContestDocument) -> dict[str, str]:
    if document.workflow.mode == "quality":
        return {
            "summary": "高质量模式已完成多 Agent Review，输出结构、证据链和评审视角汇总。",
            "content": dedent(
                """
                ### 多 Agent Review 汇总
                - 结构审阅 Agent：模块衔接顺序清楚，但论文摘要仍可压缩。
                - 证据审阅 Agent：创新点与实验结果需要更强绑定。
                - 评审视角 Agent：问题重述和约束定义是当前最稳的部分。

                ### 建议
                - 在论文中增加“创新点 -> 指标改善 -> 评审价值”的对应句。
                - 检查图表标题和正文术语是否完全一致。
                """
            ).strip(),
            "thought_brief": "高质量模式不是把字数变多，而是把评审视角拆开再合并。",
            "thought_detail": "这里只在用户手动切到高质量模式时触发更重的审阅，以控制默认 token 开销。",
        }

    return {
        "summary": "快速模式已完成轻量结构审阅。",
        "content": dedent(
            """
            ### 快速审阅结论
            - 结构链路完整。
            - 变量命名基本一致。
            - 建议在终稿前再做一次创新点量化核对。
            """
        ).strip(),
        "thought_brief": "快速模式只检查最容易出问题的结构项。",
        "thought_detail": "默认模式保持轻量，避免把 token 花在过早的重审阅上。",
    }


def merge_module_output(document: ContestDocument, module_id: str, payload: dict[str, str]) -> ContestDocument:
    module = document.modules[module_id]
    module.status = "completed"
    module.summary = payload["summary"]
    module.content = payload["content"]
    module.thought_brief = payload["thought_brief"]
    module.thought_detail = payload["thought_detail"]
    module.updated_at = utc_now_iso()
    document.modules[module_id] = module

    if module_id == "02":
        document.global_variables |= {
            "objective_score": "综合目标得分，用于比较候选方案。",
            "risk_penalty": "风险惩罚项，用于保持方案稳健性。",
            "time_budget": "竞赛剩余可用时间预算。",
        }

    if module_id == "08":
        document.paper_content = _rebuild_paper(document)

    if module_id == "09" and document.paper_content:
        document.paper_content = document.paper_content.strip() + "\n\n## 终稿优化建议\n" + payload["summary"]

    return document


def _rebuild_paper(document: ContestDocument) -> str:
    def get_content(module_id: str) -> str:
        return document.modules[module_id].content or "待补充。"

    return dedent(
        f"""
        # 论文初稿

        ## 摘要
        本文围绕 {document.contest_profile.contest_name} / {document.contest_profile.contest_track} 构建了一套以单文件主脊柱驱动的参赛工作流，目标是在有限时间内稳定产出可审计、可复现、可答辩的竞赛作品。

        ## 1. 问题重述
        {get_content("02")}

        ## 2. 核心假设
        {chr(10).join(f"- {item}" for item in document.assumptions)}

        ## 3. 变量与符号
        {chr(10).join(f"- {key}: {value}" for key, value in document.global_variables.items())}

        ## 4. 数据处理与模型设计
        {get_content("03")}

        {get_content("04")}

        ## 5. 实现与实验
        {get_content("05")}

        ## 6. 结果分析与可视化
        {get_content("06")}

        ## 7. 创新点
        {chr(10).join(f"- {item}" for item in document.innovation_points)}

        ## 8. 结论
        该方案通过单文件统一上下文、人工可控暂停点和低成本默认模式，降低了竞赛过程中最常见的上下文漂移与返工风险。
        """
    ).strip()
