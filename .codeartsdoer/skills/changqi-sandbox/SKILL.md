---
name: changqi-sandbox
description: 在华为云 AI 开发者空间免费体验容器内启动或验收常启服务，核对 Redis 命中、指引一致性和隐私边界。
---

以含 build.mjs 的项目目录为起点。只使用已获得的免费容器和回环地址，不调用公有云资源创建接口，不读取凭据，不发布外网端口。

1. 若 8712 已有本项目服务，直接验收，不覆盖文件或重启进程。若未启动，先确认具备 Node.js 22、已安装的 backend 依赖及可信的 redis-server。只在对应端口空闲时按 backend/README.md 启动。无依赖或已有未知服务时报告原因。
2. 在项目根目录运行 node tests/all.mjs，在 backend 执行 node check.mjs。全新服务首次验收使用 node check.mjs --cold，已有缓存不加 --cold。不能清空共享缓存。
3. 执行 node verify-cache.mjs，用 Redis 客户端只读核实 7 个公开事项的有效期与内容。记录输出，确认传输字段、禁用的写操作与缺失编号响应。
4. 报告真实数据库引擎、Redis 版本、7 项查询、缓存和断言结果。PGlite 或自托管 PostgreSQL 不得写成华为云 RDS。自托管 Redis 不得写成 DCS。不得记录账号、访问地址、凭据、实例标识或个人信息。
