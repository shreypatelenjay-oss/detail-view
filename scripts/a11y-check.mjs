#!/usr/bin/env node
/**
 * Accessibility gate — runs axe-core against the running app at desktop + mobile
 * viewports and exits non-zero on any WCAG 2 A/AA violation. Dependency-free:
 * launches headless Chrome and drives it over the DevTools Protocol using Node's
 * built-in `WebSocket`/`fetch` (requires Node >= 22). axe-core is injected into
 * the page from CDN.
 *
 * Env:
 *   A11Y_BASE_URL  base origin (default http://localhost:4173 — `vite preview`)
 *   A11Y_PATHS     comma-separated routes (default /leads/lead_001)
 *   CHROME_BIN     chrome binary (default: first of common names found on PATH)
 */
import { spawn, spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const BASE = process.env.A11Y_BASE_URL || 'http://localhost:4173'
const PATHS = (process.env.A11Y_PATHS || '/leads/lead_001').split(',').map(s => s.trim()).filter(Boolean)
const PORT = 9333
const AXE_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/axe-core/4.10.2/axe.min.js'
const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900, dsf: 1, mobile: false },
  { name: 'mobile',  width: 390,  height: 844, dsf: 2, mobile: true },
]
const sleep = (ms) => new Promise(r => setTimeout(r, ms))

function findChrome() {
  if (process.env.CHROME_BIN) return process.env.CHROME_BIN
  for (const bin of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']) {
    if (spawnSync('which', [bin]).status === 0) return bin
  }
  throw new Error('No Chrome/Chromium binary found (set CHROME_BIN)')
}

const profile = mkdtempSync(join(tmpdir(), 'a11y-chrome-'))
const chrome = spawn(findChrome(), [
  '--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
  '--no-sandbox', '--disable-gpu', '--hide-scrollbars', 'about:blank',
], { stdio: 'ignore' })

function cleanup() {
  try { chrome.kill('SIGKILL') } catch { /* noop */ }
  try { rmSync(profile, { recursive: true, force: true }) } catch { /* noop */ }
}

async function getPageTarget() {
  for (let i = 0; i < 50; i++) {
    try {
      const targets = await (await fetch(`http://localhost:${PORT}/json`)).json()
      const page = targets.find(t => t.type === 'page')
      if (page) return page
    } catch { /* not up yet */ }
    await sleep(200)
  }
  throw new Error('Chrome DevTools endpoint did not come up')
}

function rpc(ws) {
  let id = 0
  const pending = new Map()
  const events = []
  ws.onmessage = (m) => {
    const msg = JSON.parse(m.data)
    if (msg.id && pending.has(msg.id)) {
      const p = pending.get(msg.id); pending.delete(msg.id)
      msg.error ? p.reject(new Error(JSON.stringify(msg.error))) : p.resolve(msg.result)
    } else if (msg.method) events.push(msg.method)
  }
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => { const i = ++id; pending.set(i, { resolve, reject }); ws.send(JSON.stringify({ id: i, method, params })) })
  const waitFor = async (evt, t = 10000) => { const s = Date.now(); while (!events.includes(evt) && Date.now() - s < t) await sleep(50) }
  const clearEvents = () => { events.length = 0 }
  return { send, waitFor, clearEvents }
}

async function auditRoute(page, path, vp) {
  const ws = new WebSocket(page.webSocketDebuggerUrl)
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej })
  const { send, waitFor, clearEvents } = rpc(ws)
  await send('Page.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: vp.width, height: vp.height, deviceScaleFactor: vp.dsf, mobile: vp.mobile })
  await send('Emulation.setTouchEmulationEnabled', { enabled: vp.mobile })
  clearEvents()
  await send('Page.navigate', { url: BASE + path })
  await waitFor('Page.loadEventFired')
  await sleep(2800)
  await send('Runtime.evaluate', {
    expression: `new Promise((res, rej) => { const s=document.createElement('script'); s.src=${JSON.stringify(AXE_CDN)}; s.onload=()=>res('ok'); s.onerror=()=>rej(new Error('axe cdn failed')); document.head.appendChild(s); })`,
    awaitPromise: true,
  })
  const { result } = await send('Runtime.evaluate', {
    expression: `axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa'] } })
      .then(r => JSON.stringify(r.violations.map(v => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length, targets: v.nodes.slice(0,4).map(n => n.target.join(' ')) }))))`,
    awaitPromise: true, returnByValue: true,
  })
  ws.close()
  return JSON.parse(result.value)
}

try {
  const page = await getPageTarget()
  let total = 0
  for (const path of PATHS) {
    for (const vp of VIEWPORTS) {
      const violations = await auditRoute(page, path, vp)
      const label = `${path} [${vp.name}]`
      if (violations.length) {
        total += violations.length
        console.error(`✗ ${label} — ${violations.length} violation rule(s):`)
        for (const v of violations) {
          console.error(`   [${v.impact}] ${v.id} — ${v.help} (${v.nodes} node${v.nodes > 1 ? 's' : ''})`)
          v.targets.forEach(t => console.error(`      • ${t}`))
        }
      } else {
        console.log(`✓ ${label} — 0 violations`)
      }
    }
  }
  cleanup()
  if (total > 0) {
    console.error(`\nAccessibility gate FAILED: ${total} violation rule(s).`)
    process.exit(1)
  }
  console.log('\nAccessibility gate passed (WCAG2 A/AA).')
  process.exit(0)
} catch (err) {
  cleanup()
  console.error('a11y-check error:', err.message)
  process.exit(2)
}
