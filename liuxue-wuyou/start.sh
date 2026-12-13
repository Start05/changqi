#!/bin/bash
# 本地一键启动脚本（macOS）：数据库 + Django 后端 + Vite 前端
# 用法：
#   ./start.sh          启动全部服务
#   ./start.sh stop     停止全部服务
#   ./start.sh restart  重启
#   ./start.sh db       仅启动数据库
#   ./start.sh status   查看状态

set -uo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
FRONTEND_DIR="$ROOT_DIR/frontend"
RUNTIME_DIR="$BACKEND_DIR/.runtime"
LOG_DIR="$RUNTIME_DIR/logs"

MYSQL_BASE="/usr/local/mysql"
MYSQL_ADMIN="$MYSQL_BASE/bin/mysqladmin"
MYSQLD="$MYSQL_BASE/bin/mysqld"
MYSQL_CLI="$MYSQL_BASE/bin/mysql"
MYSQL_DATA="$RUNTIME_DIR/mysql/data"
MYSQL_SOCKET="$RUNTIME_DIR/mysql/mysql.sock"
MYSQL_PIDFILE="$RUNTIME_DIR/mysql/mysqld.pid"
MYSQL_LOG="$RUNTIME_DIR/mysql/error.log"
MYSQL_PORT=3307
DB_NAME="study_abroad"

BACKEND_PORT=8000
FRONTEND_PORT=5173

BACKEND_LOG="$LOG_DIR/backend.log"
FRONTEND_LOG="$LOG_DIR/frontend.log"
BACKEND_PIDFILE="$RUNTIME_DIR/backend.pid"
FRONTEND_PIDFILE="$RUNTIME_DIR/frontend.pid"

mkdir -p "$LOG_DIR" "$RUNTIME_DIR/mysql"

resolve_node() {
  if [ -d "$HOME/.nvm/versions/node" ]; then
    latest="$(ls -1 "$HOME/.nvm/versions/node" | sort -V | tail -1)"
    if [ -x "$HOME/.nvm/versions/node/$latest/bin/node" ]; then
      export PATH="$HOME/.nvm/versions/node/$latest/bin:$PATH"
      return 0
    fi
  fi
  if command -v node >/dev/null 2>&1; then
    return 0
  fi
  echo "找不到 node，请先安装 Node.js 20.x 或更高版本。" >&2
  return 1
}

port_pid() {
  lsof -nP -iTCP:"$1" -sTCP:LISTEN -t 2>/dev/null | head -1
}

db_is_up() {
  "$MYSQL_ADMIN" --socket="$MYSQL_SOCKET" -u root ping >/dev/null 2>&1
}

db_start() {
  if db_is_up; then
    echo "· MySQL 已在运行（${MYSQL_PORT}）"
    return 0
  fi
  if [ -n "$(port_pid $MYSQL_PORT)" ]; then
    echo "· ${MYSQL_PORT} 已被其他进程占用，跳过启动：$(port_pid $MYSQL_PORT)" >&2
    return 1
  fi
  if [ ! -d "$MYSQL_DATA" ]; then
    echo "· 首次初始化 MySQL 数据目录..."
    "$MYSQLD" --initialize-insecure --basedir="$MYSQL_BASE" --datadir="$MYSQL_DATA" \
      --log-error="$RUNTIME_DIR/mysql/init.err" || return 1
  fi
  "$MYSQLD" --basedir="$MYSQL_BASE" --datadir="$MYSQL_DATA" \
    --port="$MYSQL_PORT" --bind-address=127.0.0.1 \
    --socket="$MYSQL_SOCKET" --pid-file="$MYSQL_PIDFILE" \
    --log-error="$MYSQL_LOG" --mysqlx=OFF --daemonize || return 1

  for _ in $(seq 1 20); do
    db_is_up && break
    sleep 0.5
  done
  if ! db_is_up; then
    echo "· MySQL 启动失败，日志：$MYSQL_LOG" >&2
    return 1
  fi

  "$MYSQL_CLI" -h 127.0.0.1 -P "$MYSQL_PORT" -u root \
    -e "CREATE DATABASE IF NOT EXISTS \`$DB_NAME\` CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci" || return 1
  echo "· MySQL 已就绪（127.0.0.1:${MYSQL_PORT}，库 ${DB_NAME}）"
}

backend_start() {
  if [ -n "$(port_pid $BACKEND_PORT)" ]; then
    echo "· 后端已在运行（${BACKEND_PORT}）"
    return 0
  fi
  (
    cd "$BACKEND_DIR" || exit 1
    nohup .venv/bin/python manage.py runserver "127.0.0.1:$BACKEND_PORT" --noreload \
      > "$BACKEND_LOG" 2>&1 &
    echo $! > "$BACKEND_PIDFILE"
  )
  for _ in $(seq 1 30); do
    if curl -s -o /dev/null "http://127.0.0.1:$BACKEND_PORT/api/auth/image-captcha/"; then
      echo "· 后端已启动 http://127.0.0.1:$BACKEND_PORT"
      return 0
    fi
    sleep 0.5
  done
  echo "· 后端启动失败，查看日志：$BACKEND_LOG" >&2
  tail -20 "$BACKEND_LOG" >&2
  return 1
}

frontend_start() {
  if [ -n "$(port_pid $FRONTEND_PORT)" ]; then
    echo "· 前端已在运行（${FRONTEND_PORT}）"
    return 0
  fi
  resolve_node || return 1
  if [ ! -d "$FRONTEND_DIR/node_modules" ]; then
    echo "· 首次安装前端依赖..."
    (cd "$FRONTEND_DIR" && npm install --no-audit --no-fund) || return 1
  fi
  (
    cd "$FRONTEND_DIR" || exit 1
    nohup npm run dev -- --host 127.0.0.1 --port "$FRONTEND_PORT" \
      > "$FRONTEND_LOG" 2>&1 &
    echo $! > "$FRONTEND_PIDFILE"
  )
  for _ in $(seq 1 60); do
    if curl -s -o /dev/null "http://127.0.0.1:$FRONTEND_PORT"; then
      echo "· 前端已启动 http://127.0.0.1:$FRONTEND_PORT"
      return 0
    fi
    sleep 0.5
  done
  echo "· 前端启动失败，查看日志：$FRONTEND_LOG" >&2
  tail -20 "$FRONTEND_LOG" >&2
  return 1
}

stop_pidfile() {
  local name="$1" pidfile="$2"
  if [ -f "$pidfile" ]; then
    local pid
    pid="$(cat "$pidfile" 2>/dev/null)"
    if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then
      kill "$pid" 2>/dev/null
      echo "· 已停止 ${name}（pid ${pid}）"
    fi
    rm -f "$pidfile"
  fi
}

free_port() {
  # 等端口释放，5 秒还没退就强杀
  local port="$1" name="$2" pid
  for _ in $(seq 1 10); do
    pid="$(port_pid "$port")"
    [ -z "$pid" ] && return 0
    sleep 0.5
  done
  pid="$(port_pid "$port")"
  [ -n "$pid" ] && kill -9 "$pid" 2>/dev/null && echo "· 强制结束 ${name}（pid ${pid}）"
  sleep 1
  return 0
}

do_stop() {
  stop_pidfile "前端" "$FRONTEND_PIDFILE"
  [ -n "$(port_pid $FRONTEND_PORT)" ] && kill "$(port_pid $FRONTEND_PORT)" 2>/dev/null
  free_port "$FRONTEND_PORT" "前端"
  stop_pidfile "后端" "$BACKEND_PIDFILE"
  [ -n "$(port_pid $BACKEND_PORT)" ] && kill "$(port_pid $BACKEND_PORT)" 2>/dev/null
  free_port "$BACKEND_PORT" "后端"
  rm -f "$BACKEND_PIDFILE" "$FRONTEND_PIDFILE"
  if db_is_up; then
    "$MYSQL_ADMIN" --socket="$MYSQL_SOCKET" -u root shutdown 2>/dev/null && echo "· 已停止 MySQL"
  fi
  echo "· 全部服务已停止"
}

do_status() {
  db_is_up && echo "MySQL    : 运行中 ($MYSQL_PORT)" || echo "MySQL    : 未运行"
  [ -n "$(port_pid $BACKEND_PORT)" ] && echo "Django   : 运行中 (http://127.0.0.1:$BACKEND_PORT)" || echo "Django   : 未运行"
  [ -n "$(port_pid $FRONTEND_PORT)" ] && echo "Vite     : 运行中 (http://127.0.0.1:$FRONTEND_PORT)" || echo "Vite     : 未运行"
}

case "${1:-start}" in
  start)
    db_start || exit 1
    backend_start || exit 1
    frontend_start || exit 1
    echo ""
    echo "打开浏览器访问：http://127.0.0.1:$FRONTEND_PORT"
    echo "接口地址：      http://127.0.0.1:$BACKEND_PORT/api/"
    ;;
  stop) do_stop ;;
  restart) do_stop; sleep 1; "$0" start ;;
  db) db_start ;;
  status) do_status ;;
  *) echo "用法：$0 {start|stop|restart|db|status}" >&2; exit 1 ;;
esac
