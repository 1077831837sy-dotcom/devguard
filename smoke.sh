#!/usr/bin/env bash
# smoke.sh —— 改完就跑这一条。全绿退出 0，有失败退出 1
# 用法：B=http://127.0.0.1:3000 bash smoke.sh
set -uo pipefail

B=${B:-http://127.0.0.1:3000}
fail=0
tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT

# ck 名字 路径 期望状态码
ck() {
  local code
  code=$(curl -sS -m 8 -o "$tmp" -w '%{http_code}' "$B$2" 2>/dev/null) || code=000
  if [ "$code" = "$3" ]; then
    echo "ok    $1"
  else
    echo "FAIL  $1  http=$code (期望 $3)"
    head -c 300 "$tmp"; echo
    fail=1
  fi
}

# has 名字 路径 正则  —— 断言响应里有某个字段
has() {
  if curl -sS -m 8 "$B$2" 2>/dev/null | grep -Eq "$3"; then
    echo "ok    $1"
  else
    echo "FAIL  $1  响应里没有匹配 $3"
    fail=1
  fi
}

ck  health            /health               200
ck  index             /                     200

# ↓↓↓ 换成你自己的接口 ↓↓↓
# ck  list            /api/items            200
# has item_fields     /api/items            '"id":'
# ck  not_found       /api/nope             404
# ↑↑↑ 换成你自己的接口 ↑↑↑

if [ $fail = 0 ]; then
  echo "ALL PASS"
else
  echo "有失败项"
fi
exit $fail