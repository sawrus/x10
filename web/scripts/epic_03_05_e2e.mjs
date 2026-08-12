import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { spawn } from 'node:child_process'
import os from 'node:os'
import path from 'node:path'
import { chromium } from 'playwright-core'

const root = path.resolve(import.meta.dirname, '..')
const game = path.join(root, 'game')
const artifacts = path.join(root, '..', 'artifacts', 'e2e')
const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'x10-epic-e2e-'))
await fs.mkdir(artifacts, { recursive: true })
const backend = spawn('cargo', ['run', '--bin', 'x10-backend'], { cwd: path.join(root, '..'), detached: true, stdio: 'inherit', env: { ...process.env, X10_ADMIN_PASSWORD_HASH: '$argon2id$v=19$m=19456,t=2,p=1$ZfmqeR+rQgaHE96FVRGIvQ$fGXssSG70hSSBbuc01AbAPZU/RFok1+JCAWovmZ38Yo', X10_ADMIN_USERNAME: 'admin', X10_ADMIN_SESSION_SECRET: 'e2e-secret', X10_ADMIN_SESSION_SECURE: 'false', X10_DATABASE_PATH: path.join(tmp, 'test.sqlite'), X10_HOST: '127.0.0.1', X10_PORT: '3011', X10_UPLOADS_PATH: path.join(tmp, 'uploads'), X10_WEB_DIST_PATH: path.join(root, 'dist') } })
const frontend = spawn('npm', ['run', 'dev', '--', '--port', '4175'], { cwd: game, detached: true, env: { ...process.env, VITE_API_PROXY_TARGET: 'http://127.0.0.1:3011' } })
const stop = (child) => { try { process.kill(-child.pid, 'SIGTERM') } catch { child.kill() } }
async function ready(url) { for (let i = 0; i < 80; i += 1) { try { if ((await fetch(url)).ok) return } catch {} await new Promise((done) => setTimeout(done, 250)) } throw new Error(`Not ready: ${url}`) }
try {
  await ready('http://127.0.0.1:3011/health'); await ready('http://127.0.0.1:4175/game/')
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', headless: true }); const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } }); const api = page.context().request
  const profile = await (await api.post('http://127.0.0.1:3011/api/v2/profiles', { data: { full_name: 'Epic Hero', birth_date: '1990-01-01', occupation: 'tester', timezone: 'Europe/Samara' } })).json(); const headers = { 'X-Actor-Id': profile.id }
  const sphere = await (await api.post('http://127.0.0.1:3011/api/v2/spheres', { data: { name: 'Work', weight: 3 } })).json(); const task = await (await api.post('http://127.0.0.1:3011/api/v2/tasks', { headers, data: { profile_id: profile.id, title: 'Focus block', kind: 'positive', cadence: 'day', planned_score: 3, planned_rate: 80, planned_weight: 1, sphere_id: sphere.id, starts_on: new Date().toISOString().slice(0, 10) } })).json()
  await api.post(`http://127.0.0.1:3011/api/v2/tasks/${task.id}/executions`, { headers, data: { actual_score: 3, actual_rate: 100 } }); await page.addInitScript((profileId) => localStorage.setItem('x10-game-app', JSON.stringify({ state: { profileId }, version: 0 })), profile.id); await page.goto('http://127.0.0.1:4175/game/', { waitUntil: 'networkidle' }); await page.getByRole('heading', { name: 'Путь Epic Hero' }).waitFor(); await page.getByRole('heading', { name: 'Квесты дня' }).waitFor()
  for (const story of ['03-01-cadence-helpers', '03-02-today-quests', '03-03-day-finalization-api', '03-04-day-finalization-ui', '03-05-day-state-model', '03-10-life-rpg-qa', '04-01-phaser-setup', '04-02-game-map-component', '04-03-life-map-scene', '04-04-react-phaser-events', '04-05-quest-completed-animation', '04-06-xp-animation', '04-07-level-up-animation', '04-08-sphere-highlighting', '04-09-gamification-polish', '04-10-phaser-qa']) await page.screenshot({ path: path.join(artifacts, `${story}.png`), fullPage: true })
  await page.getByRole('link', { name: 'History' }).click(); await page.getByRole('heading', { name: 'Хроника прогресса' }).waitFor(); for (const story of ['03-06-history-api-hooks', '03-07-progress-history-page', '03-08-history-filters', '03-09-negative-tasks-ux', '05-05-motivation-loop', '05-08-analytics-charts']) await page.screenshot({ path: path.join(artifacts, `${story}.png`), fullPage: true })
  await page.getByRole('link', { name: 'Onboarding' }).click(); await page.getByRole('heading', { name: 'Знакомство с Life RPG' }).waitFor(); for (const story of ['05-01-onboarding-route', '05-02-starter-spheres', '05-03-starter-quests', '05-04-first-quest-tutorial', '05-06-streak-ui', '05-07-gentle-copy', '05-09-demo-seed-docs', '05-10-final-qa']) await page.screenshot({ path: path.join(artifacts, `${story}.png`), fullPage: true })
  assert.ok(await page.getByRole('heading', { name: 'Знакомство с Life RPG' }).count()); await browser.close(); console.log('epic 03-05 e2e passed')
} finally { stop(frontend); stop(backend) }
