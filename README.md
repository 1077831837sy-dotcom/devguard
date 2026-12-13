# devguard

自建服务的最小验收工具集。解决的问题只有一个：**改完代码，怎么知道它真的还能用。**

扫代码、看 diff 只能证明语法没坏，证明不了功能没坏。能跑通的那一遍才算数。

## 里面有什么

| 文件 | 作用 |
| --- | --- |
| `health.js` | Express 的 `/health` 路由示例：逐项探活依赖，任一挂掉返回 503 |
| `smoke.sh` | 冒烟脚本：状态码 + 关键字段断言，全部通过退出码为 0 |
| `pre-push` | 挂到 git hook，smoke 不过就推不上去 |
| `AI_PROMPT.md` | 一段可以直接喂给 AI 的说明，让它按你的技术栈生成这两个文件 |
| `LICENSE` | MIT |

## 三步装上

```bash
# 1. 抄 health.js 里的写法，给你的服务加一个 /health
# 2. 改 smoke.sh 里的地址和接口，跑一遍
bash smoke.sh

# 3. 挂到 push 前
cp pre-push .git/hooks/pre-push && chmod +x .git/hooks/pre-push smoke.sh
```

## 验证链

每次改动按顺序走一遍，不跳步：

1. 构建通过（`npm run build` / `tsc --noEmit`）
2. 服务重启后进程还活着（`systemctl is-active`，别只看有没有报错）
3. `/health` 返回 200 且 `checks` 全为 true
4. `bash smoke.sh` 全绿
5. 手动走一遍本次改动影响的页面路径

一件事只验一次，但这条链要**可重复**。靠肉眼反复看，不叫检查。

## 两个容易踩的坑

- `/health` 只返回 `{ok:true}` 等于没写。它必须真的去连一次数据库、打一次上游接口。
- git 只能告诉你改了哪些文件，不能告诉你还能不能用。构建注入 commit hash，页面上能看见版本，出问题时先对版本再对日志。

## 适合谁

自己在家里机器上跑服务、前后端都自己写、改完没人帮你 review 的人。
