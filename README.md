# Phalanx · 数学竞赛协作工作台

**10 个核心模块，把一份赛题推进到可评审的论文。**

Phalanx 将变量定义、实验设计、代码测试、图表和论文草稿放进共享工作区。到评审阶段，团队可以选择单次快速审阅，或让多个智能体交叉评审，再根据评分迭代下一版。

| 阶段 | 模块 | 交付内容 |
| --- | --- | --- |
| 读题与建模 | 01–04 | 题目画像、变量约束、数据处理方案和对照实验 |
| 实现与表达 | 05–08 | 测试点、图表、量化结果和论文草稿 |
| 评审与迭代 | 13 → 09 | 多模型意见、评分和下一轮修改清单 |

[交互界面](src/components/contest-assistant/contest-assistant-shell.tsx) · [接口客户端](src/lib/contest-api.ts) · [模块目录](backend/app/module_catalog.py) · [工作流](backend/app/workflow.py)

```mermaid
flowchart LR
 A[Next.js] --> B[FastAPI]
 B --> C[工作流]
 C --> D[模块引擎]
 C --> E[持久化存储]
```

## 本地启动

需要 Docker 和 Compose。先检查 [环境变量模板](.env.example)，在 PowerShell 里创建本机配置，不要覆盖已有文件。

```powershell
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

1. 将 `JWT_SECRET` 和 `BOOTSTRAP_ADMIN_CODE` 分别替换为独立的随机值，不要使用示例值。只填写实际使用的模型配置。
2. 容器内存储路径应落在 `/app/storage`。Compose 会挂载宿主机的 `storage`，首次试用前请备份该目录。
3. 保持默认端口时，用 `http://localhost:3000` 打开前端。浏览器会请求 `http://localhost:8000/api`。

```powershell
docker compose config --quiet
docker compose up --build
```

另开终端执行 `Invoke-RestMethod http://localhost:8000/health`，期望返回 `message: ok`。这只验证后端服务，不代表外部模型已经连通。用 `docker compose down` 停止服务。

前端只在构建时接收公开的 `NEXT_PUBLIC_API_BASE_URL` 参数，不读取后端密钥。更改该构建参数后请重新构建前端。若本机只提供独立的 `docker-compose` 命令，可用它替代 `docker compose`。

## 开发检查

前端在根目录运行 `npm ci` 和 `npm run typecheck`。后端依赖在 [requirements.txt](backend/requirements.txt)，配置读取见 [settings.py](backend/app/settings.py)。若保存失败，先检查 [挂载目录](docker-compose.yml) 的写权限和 [存储实现](backend/app/storage.py)。
