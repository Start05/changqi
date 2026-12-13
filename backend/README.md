# 在免费容器或 Mac 上运行

使用 Node.js 22、npm 和 Redis Server。只用本机回环地址。若仅演示静态版，直接打开根目录 index.html 即可，不需要以下服务。

## 从干净环境启动

先确认本机 56379 和 8712 端口未被使用。进入 backend 目录，执行以下命令。Redis 在前台运行，关闭该窗口时可按 Ctrl+C 停止。只在独立的新实例使用此配置。

```sh
npm ci --ignore-scripts --no-audit --no-fund
redis-server --bind 127.0.0.1 --port 56379 --save "" --appendonly no
```

在第二个终端进入 backend 目录，启动内存版数据库及 HTTP 服务。

```sh
CQ_DB=pglite node server.mjs
```

在第三个终端进入 backend，首次打开页面之前执行验收。之后用浏览器访问 http://127.0.0.1:8712/ 。在云容器中，此地址仅指容器自身。下载到 Mac 的 HTML 是独立的静态版。

```sh
node check.mjs --cold
node verify-cache.mjs
```

重复检查请去掉 --cold。首次启动会把 7 项公开指南写入按内容版本区分的表，并刷新这 7 个缓存键。仅通过事项 ID 读取公开步骤，不上传问题和表单。Redis 缓存有效期 1800 秒。进程停止时内存数据消失，下次启动从项目文件重建。

## 已有 PostgreSQL 的可选路径

若已有独立测试用 PostgreSQL 服务监听在本机 55432，可不设置 CQ_DB，使用 CQ_PGUSER 和 CQ_DATABASE 指定项目专用账号及数据库。该账号需要建表、插入、更新与查询权限。此路径没有经过本次云端验收。程序不创建云资源，未开通托管 RDS 或 DCS。

## 码道

在已确认免费的体验环境中使用项目技能 changqi-sandbox。若项目技能未自动识别，可指定读取 .codeartsdoer/skills/changqi-sandbox/SKILL.md 并按其中的步骤验收。仅当运行环境已具备服务时使用复测步骤。公开仓库不保存登录信息或容器私有链接。

### 本次工作区

实际操作使用开发者空间左侧的 CodeArts WebUI。先切换到码道目录，再上传源码。在已运行的体验容器中，项目根目录为 /workspace/cq-live，服务进程和自托管缓存仅在此次体验会话有效。复测可在该目录依次执行以下命令。

```sh
node tests/all.mjs
node backend/check.mjs
node backend/verify-cache.mjs
```
