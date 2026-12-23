#!/bin/bash
# 从当前源码目录安装，不下载或覆盖文件
set -eu
cd "$(dirname "$0")/.."
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
command -v node >/dev/null || { echo "请安装 Node.js 22.5 或更高版本"; exit 1; }
exec node src/init.mjs
