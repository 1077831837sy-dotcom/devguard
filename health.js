// health.js —— 逐项探活，别只返回 ok
// 用法：把 probe 换成你自己的检查函数，然后 app.use('/', healthRouter)
const express = require('express')
const router = express.Router()

const TIMEOUT = 3000

function withTimeout(p, ms = TIMEOUT) {
  return Promise.race([
    p,
    new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms)),
  ])
}

// 每项检查都返回 { ok:boolean, msg?:string }
async function probeDb(db) {
  try {
    await withTimeout(db.query('select 1'))
    return { ok: true }
  } catch (e) {
    return { ok: false, msg: String(e.message || e).slice(0, 160) }
  }
}

async function probeUpstream(url) {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT) })
    return { ok: r.ok, msg: r.ok ? undefined : 'http ' + r.status }
  } catch (e) {
    return { ok: false, msg: String(e.message || e).slice(0, 160) }
  }
}

router.get('/health', async (req, res) => {
  res.set('Cache-Control', 'no-store')
  const items = {
    db: await probeDb(global.db),
    upstream: await probeUpstream(process.env.UPSTREAM_URL || 'https://example.com'),
  }
  const ok = Object.values(items).every((x) => x.ok)
  res.status(ok ? 200 : 503).json({
    ok,
    commit: process.env.GIT_SHA || 'dev',
    uptime: Math.round(process.uptime()),
    at: new Date().toISOString(),
    items,
  })
})

module.exports = router
