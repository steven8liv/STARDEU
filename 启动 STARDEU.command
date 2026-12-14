#!/bin/zsh -l
set -e
cd "$(dirname "$0")"
if /usr/bin/curl -fs --max-time 2 http://127.0.0.1:48157/ | /usr/bin/grep -q '<title>STARDEU'; then
  /usr/bin/open 'http://127.0.0.1:48157/'
  exit 0
fi
if ! command -v npm >/dev/null; then
  echo '请先安装 Node.js 22.13 或更新版本。'
  exit 1
fi
if [[ ! -x node_modules/.bin/vite ]]; then
  npm ci
fi
if [[ ! -f dist/index.html ]]; then
  npm run build
fi
echo '本机地址为 http://127.0.0.1:48157/。如果已启动，直接在浏览器中打开即可。'
exec npm start -- --open
