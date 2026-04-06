#!/bin/bash

# 停止 kuaichaproxy 服务

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PID_FILE="$SCRIPT_DIR/.kuaichaproxy.pid"

if [ ! -f "$PID_FILE" ]; then
    echo "未找到 PID 文件，尝试直接查找进程..."

    # 尝试通过端口查找
    PID=$(lsof -i :3002 -sTCP:LISTEN -t 2>/dev/null)
    if [ -n "$PID" ]; then
        echo "找到 kuaichaproxy 进程 (PID: $PID)，正在停止..."
        kill "$PID" 2>/dev/null && echo "已停止" || echo "停止失败"
        exit 0
    fi

    echo "kuaichaproxy 未运行"
    exit 0
fi

PID=$(cat "$PID_FILE")

if kill -0 "$PID" 2>/dev/null; then
    echo "停止 kuaichaproxy (PID: $PID)..."
    kill "$PID" 2>/dev/null

    # 等待进程退出
    for i in {1..5}; do
        if ! kill -0 "$PID" 2>/dev/null; then
            break
        fi
        sleep 1
    done

    # 强制杀掉
    if kill -0 "$PID" 2>/dev/null; then
        kill -9 "$PID" 2>/dev/null
        echo "强制停止"
    else
        echo "已停止"
    fi

    rm -f "$PID_FILE"
else
    echo "进程不存在，清理 PID 文件"
    rm -f "$PID_FILE"
fi
