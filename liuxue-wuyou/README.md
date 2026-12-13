# 留学无忧（StudyAbroadGuidanceAndManagement）

Django 5.2 + DRF 后端（MySQL）+ Vue 3 + Vite 前端。本机（macOS，Apple Silicon）已完成本地化配置，可直接运行。

## 一键启动

```bash
cd ~/Downloads/web
./start.sh            # 启动 MySQL + 后端(8000) + 前端(5173)
./start.sh status     # 查看状态
./start.sh stop       # 全部停止（端口残留会自动强杀）
./start.sh restart    # 重启
./start.sh db         # 只启动数据库
```

启动后访问 <http://127.0.0.1:5173>，接口在 <http://127.0.0.1:8000/api/>，前端已通过 Vite 代理 `/api` 指向后端。

本地开发账号：`admin` / `admin123456`（同时是 Django 超级管理员，可登录 <http://127.0.0.1:8000/admin/>）。

## 分工

4 人小组按 **35% / 30% / 20% / 15%** 拆分工作量，模块归属、进度计划、答辩分工与课程要求对照见 [docs/分工与工作量分配.md](docs/分工与工作量分配.md)。

## 登录与导出

- **JWT 登录**：`POST /api/auth/login/` 同时返回 `access` / `refresh`（以及兼容旧代码的 `token`）。
  前端请求统一带 `Authorization: Bearer <access>`，access 过期时自动用 `POST /api/auth/refresh/` 续期并重试原请求；
  `access` 有效期 8 小时，`refresh` 14 天（`config/settings.py` 的 `SIMPLE_JWT`）。
- **Excel 导出**（需登录，返回 .xlsx）：
  - `POST /api/export/schools/`：导出当前国家的推荐院校（院校、英文名、匹配度、建议 GPA、推荐理由）
  - `POST /api/export/advice/`：导出 AI 建议（绩点分析、提升建议等，按「模块 / 内容」两列）
  - 页面上对应按钮：「推荐院校」对话框右上角、绩点管理「AI 绩点分析与提升建议」卡片右上角

## 目录

```
web/
├── start.sh                # 本地启动脚本
├── backend/
│   ├── .env                # 本机配置（端口、AI Key、SMTP），改完 ./start.sh restart
│   ├── .venv/              # Python 3.13.9 虚拟环境
│   ├── .runtime/           # 运行期数据，不纳入版本管理
│   │   ├── mysql/data/     # 本项目专用 MySQL 数据目录
│   │   ├── logs/           # backend.log / frontend.log
│   │   └── mail/           # 未配置 SMTP 时，邮件以 .log 形式落在这里
│   └── sql/schema.sql      # MySQL 基线结构（可选，用 migrate 建表则不需要）
└── frontend/               # Vue 3 + Vite + PrimeVue + Tailwind
```

## 这台机器上做过的配置

1. `backend/.venv` 原来是 Windows 版（`D:\python3.13`），已用本机 `/usr/local/bin/python3`（3.13.9）重建，并按 `requirements.txt` 装齐依赖。
2. `mysqlclient` 在本机链接的是 `/usr/local/mysql/lib` 下的 `libmysqlclient.21 / libssl.3 / libcrypto.3`，源码编译时这几个库是不带 `@rpath` 的裸名字，运行时找不到。已用 `-Wl,-headerpad_max_install_names` 重新编译，并把 `.so` 里的依赖改写为绝对路径，因此**不再需要设置 `DYLD_FALLBACK_LIBRARY_PATH`**（后台启动的进程会丢这个变量，靠它不可靠）。
3. 系统那个 MySQL（`/usr/local/mysql/data`，属主 `_mysql`）在本机没有 sudo 起不来，所以在项目内单独初始化了一个 MySQL 8.0 实例：
   - 数据目录 `backend/.runtime/mysql/data`，监听 **127.0.0.1:3307**，root 空密码（仅本机开发用）
   - 用 3307 是为了彻底避开系统 MySQL 的 3306，两个可以同时存在、互不影响
   - 库名 `study_abroad`，字符集 `utf8mb4`
4. `config/settings.py` 启动时会自动读取 `backend/.env`（已存在的真实环境变量优先），所以手动 `manage.py runserver` 也连 3307。
5. `models.py` 里 `Profile.audience_preferences / marketing_opt_in`、`AgencyApplication`、`AgencyMailBatch` 之前没有对应迁移，已补 `study/migrations/0002_...` 并执行 `migrate`。
6. 前端 `node_modules` 里是 Windows 的 `@esbuild/win32-x64` 等二进制，已删除并按 `package-lock.json` 重装（现在是 `darwin-arm64`）。
7. 开发模式下（`DEBUG=1` 且未配 SMTP）发验证码时会返回 `devCode`；本机现已配置 QQ 邮箱 SMTP，该开发模式自动关闭，验证码真实发信，不再回传。
8. `backend/.env` 里固定了 `DJANGO_SECRET_KEY`（原来每次启动随机生成，重启后图形验证码等签名会失效）；同时配置了 `AI_CA_BUNDLE`，`settings.py` 会在启动时把它设为 `SSL_CERT_FILE`，让 AI 请求与 SMTP 的 HTTPS 校验都能通过。
9. 邮件已接通 QQ 邮箱（`smtp.qq.com:465` + SSL 授权码），注册/重置验证码与机构投递会真实发信，已实测发信成功。

## AI 与邮件：配置在 `backend/.env`

AI 已接好阿里云百炼（workspace 兼容 OpenAI 接口）的 `deepseek-v4.1-flash-1017`，改完 `./start.sh restart` 生效。

```bash
# AI（智能规划、院校推荐、成绩单识别）
AI_API_KEY=sk-ws-...
AI_API_URL=https://ws-81lh73l2632nto1v.cn-beijing.maas.aliyuncs.com/compatible-mode/v1/chat/completions
AI_QUICK_MODEL=deepseek-v4.1-flash-1017
AI_ADVANCED_MODEL=deepseek-v4.1-flash-1017
AI_BEST_MODEL=deepseek-v4.1-flash-1017
AI_VISION_MODEL=qwen3-vl-plus      # 成绩单识别需要能读图，用 VL 模型
AI_MAX_TOKENS=8192
AI_TIMEOUT=120
AI_CA_BUNDLE=/etc/ssl/cert.pem     # 本机 python.org 3.13 不带根证书，指向系统证书

# 邮件（注册验证码、重置密码、机构投递）：已配置 QQ 邮箱 SMTP
# 具体账号与授权码在 backend/.env 的 SMTP_* 配置里，端口 465 + SSL
SMTP_HOST=smtp.qq.com
SMTP_PORT=465
SMTP_USERNAME=你的邮箱@qq.com
SMTP_PASSWORD=授权码
SMTP_SSL=1
SMTP_FROM=你的邮箱@qq.com
```

邮件配好后 `dev_email_mode()` 自动关闭：接口不再回传 `devCode`，验证码只发到邮箱（前端会自动切到「验证码已发送」文案）。发信走 Django `smtp.EmailBackend`，HTTPS 校验依赖上面提到的 `SSL_CERT_FILE`，所以 `settings.py` 里在加载完 `.env` 后统一设置了该环境变量。

说明：`study/ai.py` 调模型时会带 `enable_thinking: false`，因为接口只读 `message.content`，deepseek 系列默认会先输出思考过程，不关掉容易只拿到 reasoning、拿不到正文；同时用 `AI_CA_BUNDLE` 指定的证书做 HTTPS 校验（缺省回退 `/etc/ssl/cert.pem`），否则本机 Python 会报 `CERTIFICATE_VERIFY_FAILED`。

成绩单识别兼容两种常见成绩格式：5 分制绩点会整批换算为 4 分制（×0.8）；成绩列是「优秀/良好/中等/及格/不及格」时按 95/85/75/65/50 换算成百分制，数字成绩（如 `98#`）原样解析。总分行、CET 等证书行会被跳过。

没配之前也不会崩：AI 相关接口返回「模型服务尚未配置，请设置 AI_API_KEY」，验证码走开发模式提示，其余功能正常。

## 常见问题

- **改了 `models.py`** 记得：

```bash
cd backend && .venv/bin/python manage.py makemigrations && .venv/bin/python manage.py migrate
```

- **手动跑后端**（不用脚本时）：

```bash
cd backend && .venv/bin/python manage.py runserver 127.0.0.1:8000
```

- **手动跑前端**：

```bash
cd frontend && npm run dev
```

- **改端口**：`backend/.env` 里的 `MYSQL_PORT` 和 `start.sh` 顶部的 `MYSQL_PORT` 要一起改。

- **想彻底重建后端环境**：

```bash
cd backend
/usr/local/bin/python3 -m venv .venv
MYSQLCLIENT_CFLAGS="-I/usr/local/mysql/include" \
MYSQLCLIENT_LDFLAGS="-L/usr/local/mysql/lib -lmysqlclient -lssl -lcrypto -lresolv" \
LDFLAGS="-L/usr/local/mysql/lib -Wl,-headerpad_max_install_names" \
.venv/bin/pip install -r requirements.txt
# 装完后仍需把 MySQLdb/_mysql*.so 的 libssl/libcrypto/libmysqlclient 依赖改成 /usr/local/mysql/lib 下的绝对路径
```
