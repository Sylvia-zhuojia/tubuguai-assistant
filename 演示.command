#!/bin/zsh
cd "$(dirname "$0")" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
echo '兔不乖自媒体助手 · 演示模式，仅使用模拟数据'
exec node src/demo.mjs
