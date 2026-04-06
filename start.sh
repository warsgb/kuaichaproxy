#!/bin/bash

# 启动 kuaichaproxy 服务

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

# 检查 .env 是否存在
if [ ! -f .env ]; then
    echo "警告: .env 文件不存在，复制 .env.example 为 .env"
    if [ -f .env.example ]; then
        cp .env.example .env
        echo "已创建 .env，请编辑并填入 KUAICHA_API_KEY"
        exit 1
    else
        echo "错误: .env.example 也不存在，无法创建配置"
        exit 1
    fi
fi

# 检查 API Key
source .env 2>/dev/null || true
if [ -z "$KUAICHA_API_KEY" ]; then
    echo "错误: KUAICHA_API_KEY 未配置，请编辑 .env 填入 API Key"
    exit 1
fi

# 检查是否已在运行
PID_FILE="$SCRIPT_DIR/.kuaichaproxy.pid"
if [ -f "$PID_FILE" ]; then
    OLD_PID=$(cat "$PID_FILE")
    if kill -0 "$OLD_PID" 2>/dev/null; then
        echo "kuaichaproxy 已在运行 (PID: $OLD_PID)"
        exit 0
    else
        rm -f "$PID_FILE"
    fi
fi

# 检查端口是否被占用
PORT=${PORT:-3002}
if lsof -i :$PORT -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "错误: 端口 $PORT 已被占用"
    exit 1
fi

# 安装依赖
if [ ! -d "node_modules" ]; then
    echo "安装依赖..."
    npm install
fi

# 启动
echo "启动 kuaichaproxy (端口: $PORT)..."
nohup node src/index.js > "$SCRIPT_DIR/kuaichaproxy.log" 2>&1 &
PID=$!
echo $PID > "$PID_FILE"
echo "kuaichaproxy 已启动 (PID: $PID)"
echo "日志: $SCRIPT_DIR/kuaichaproxy.log"
