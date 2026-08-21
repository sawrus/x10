import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { chromium } from 'playwright-core'
import AxeBuilder from '@axe-core/playwright'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const webDir = path.resolve(__dirname, '..')
const repoRoot = path.resolve(webDir, '..')
const gameDir = path.join(webDir, 'game')
const backendPort = Number(process.env.X10_E2E_BACKEND_PORT || '3010')
const frontendPort = Number(process.env.X10_E2E_FRONTEND_PORT || '4173')
const backendUrl = `http://127.0.0.1:${backendPort}`
const frontendUrl = `http://127.0.0.1:${frontendPort}/game/`
const adminPasswordHash =
  process.env.X10_E2E_ADMIN_PASSWORD_HASH ||
  '$argon2id$v=19$m=19456,t=2,p=1$ZfmqeR+rQgaHE96FVRGIvQ$fGXssSG70hSSBbuc01AbAPZU/RFok1+JCAWovmZ38Yo'

const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'x10-game-e2e-'))
const uploadsPath = path.join(tempRoot, 'uploads')
const databasePath = path.join(tempRoot, 'x10.sqlite3')
const screenshotDir = path.join(repoRoot, 'artifacts', 'e2e')

await fs.mkdir(uploadsPath, { recursive: true })
await fs.mkdir(screenshotDir, { recursive: true })

const chromiumExecutablePath = await resolveChromiumExecutablePath()

function pipeOutput(processHandle, label) {
  processHandle.stdout?.on('data', (chunk) => {
    process.stdout.write(`[${label}] ${chunk}`)
  })
  processHandle.stderr?.on('data', (chunk) => {
    process.stderr.write(`[${label}] ${chunk}`)
  })
}

function spawnProcess(command, args, options) {
  const child = spawn(command, args, { ...options, detached: true })
  pipeOutput(child, options.label)
  return child
}

const backend = spawnProcess(
  'cargo',
  ['run', '--bin', 'x10-backend'],
  {
    cwd: repoRoot,
    env: {
      ...process.env,
      X10_ADMIN_PASSWORD_HASH: adminPasswordHash,
      X10_ADMIN_SESSION_SECRET: 'e2e-secret',
      X10_ADMIN_SESSION_SECURE: 'false',
      X10_ADMIN_USERNAME: 'admin',
      X10_DATABASE_PATH: databasePath,
      X10_HOST: '127.0.0.1',
      X10_PORT: String(backendPort),
      X10_UPLOADS_PATH: uploadsPath,
      X10_WEB_DIST_PATH: path.join(webDir, 'dist'),
    },
    label: 'backend',
    stdio: ['ignore', 'pipe', 'pipe'],
  },
)

const frontend = spawnProcess(
  'npm',
  ['run', 'dev', '--', '--port', String(frontendPort)],
  {
    cwd: gameDir,
    env: {
      ...process.env,
      VITE_API_PROXY_TARGET: backendUrl,
    },
    label: 'game-dev',
    stdio: ['ignore', 'pipe', 'pipe'],
  },
)

async function waitFor(url, label, timeoutMs = 60_000) {
  const startedAt = Date.now()

  while (Date.now() - startedAt < timeoutMs) {
    try {
      const response = await fetch(url)
      if (response.ok) {
        return
      }
    } catch {}

    await new Promise((resolve) => setTimeout(resolve, 500))
  }

  throw new Error(`Timed out waiting for ${label} at ${url}`)
}

function pngBuffer() {
  return Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9WZ0pV8AAAAASUVORK5CYII=',
    'base64',
  )
}

async function takeScreenshot(page, name) {
  await page.screenshot({
    fullPage: true,
    path: path.join(screenshotDir, name),
  })
}

async function gameNavigate(page, label) {
  const menuToggle = page.getByRole('button', { name: 'Открыть меню' })
  if (await menuToggle.count()) await menuToggle.click()
  await page.getByRole('link', { name: label, exact: true }).click()
}

async function assertNoCriticalAccessibilityViolations(page, label) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
  assert.deepEqual(
    results.violations.map(({ help, id, impact, nodes }) => ({ help, id, impact, targets: nodes.map((node) => node.target) })),
    [],
    `${label} has WCAG A/AA accessibility violations`,
  )
}

async function waitForInputValue(locator, expectedValue, timeoutMs = 5_000) {
  const startedAt = Date.now()

  while (Date.now() - startedAt < timeoutMs) {
    if ((await locator.inputValue()) === expectedValue) {
      return
    }

    await new Promise((resolve) => setTimeout(resolve, 100))
  }

  assert.equal(await locator.inputValue(), expectedValue)
}

async function stopProcess(processHandle) {
  if (!processHandle || processHandle.killed) {
    return
  }

  const terminate = (signal) => {
    try {
      process.kill(-processHandle.pid, signal)
    } catch {
      processHandle.kill(signal)
    }
  }

  terminate('SIGTERM')

  await new Promise((resolve) => {
    const timer = setTimeout(() => {
      terminate('SIGKILL')
      resolve()
    }, 5_000)

    processHandle.once('exit', () => {
      clearTimeout(timer)
      resolve()
    })
  })
}

async function resolveChromiumExecutablePath() {
  const candidates = [
    process.env.PLAYWRIGHT_EXECUTABLE_PATH,
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean)

  for (const candidate of candidates) {
    try {
      await fs.access(candidate)
      return candidate
    } catch {}
  }

  throw new Error(
    `Unable to find a Chromium executable. Checked: ${candidates.join(', ')}`,
  )
}

async function runSpheresApiScenario(apiRequest) {
  const invalidResponse = await apiRequest.post(`${backendUrl}/api/v2/spheres`, {
    data: {
      name: '   ',
      weight: 0,
    },
  })
  assert.equal(invalidResponse.status(), 400)
  const invalidPayload = await invalidResponse.json()
  assert.equal(invalidPayload.error.code, 'VALIDATION_ERROR')
  assert.match(invalidPayload.error.message, /name|weight/)
  assert.ok(invalidPayload.error.request_id)

  const createResponse = await apiRequest.post(`${backendUrl}/api/v2/spheres`, {
    data: {
      name: 'E2E Focus',
      weight: 3,
    },
  })
  assert.equal(createResponse.status(), 201)
  const createdSphere = await createResponse.json()
  assert.match(createdSphere.id, /^[0-9a-f-]{36}$/i)
  assert.equal(createdSphere.name, 'E2E Focus')
  assert.equal(createdSphere.weight, 3)

  const listResponse = await apiRequest.get(`${backendUrl}/api/v2/spheres`)
  assert.equal(listResponse.status(), 200)
  const listedSpheres = await listResponse.json()
  assert.ok(listedSpheres.some((sphere) => sphere.id === createdSphere.id))

  const detailResponse = await apiRequest.get(`${backendUrl}/api/v2/spheres/${createdSphere.id}`)
  assert.equal(detailResponse.status(), 200)
  assert.deepEqual(await detailResponse.json(), createdSphere)

  const updateResponse = await apiRequest.patch(`${backendUrl}/api/v2/spheres/${createdSphere.id}`, {
    data: {
      name: 'E2E Deep Focus',
      weight: 5,
    },
  })
  assert.equal(updateResponse.status(), 200)
  const updatedSphere = await updateResponse.json()
  assert.deepEqual(updatedSphere, {
    id: createdSphere.id,
    name: 'E2E Deep Focus',
    weight: 5,
  })

  const updatedDetailResponse = await apiRequest.get(`${backendUrl}/api/v2/spheres/${createdSphere.id}`)
  assert.equal(updatedDetailResponse.status(), 200)
  assert.deepEqual(await updatedDetailResponse.json(), updatedSphere)

  const deleteResponse = await apiRequest.delete(`${backendUrl}/api/v2/spheres/${createdSphere.id}`)
  assert.equal(deleteResponse.status(), 204)
  assert.equal(await deleteResponse.text(), '')

  const missingResponse = await apiRequest.get(`${backendUrl}/api/v2/spheres/${createdSphere.id}`)
  assert.equal(missingResponse.status(), 404)
  const missingPayload = await missingResponse.json()
  assert.equal(missingPayload.error.code, 'NOT_FOUND')

  const finalListResponse = await apiRequest.get(`${backendUrl}/api/v2/spheres`)
  assert.equal(finalListResponse.status(), 200)
  const finalSpheres = await finalListResponse.json()
  assert.equal(finalSpheres.some((sphere) => sphere.id === createdSphere.id), false)
}

async function runTasksApiScenario(apiRequest) {
  const profileResponse = await apiRequest.post(`${backendUrl}/api/v2/profiles`, {
    data: {
      birth_date: '1990-01-01',
      full_name: 'E2E Task Hero',
      occupation: 'tester',
      timezone: 'Europe/Samara',
    },
  })
  assert.equal(profileResponse.status(), 201)
  const profile = await profileResponse.json()

  const invalidResponse = await apiRequest.post(`${backendUrl}/api/v2/tasks`, {
    headers: { 'x-actor-id': profile.id },
    data: {
      cadence: 'day',
      kind: 'positive',
      planned_rate: 10,
      planned_score: 3,
      planned_weight: 0,
      profile_id: profile.id,
      starts_on: '2026-08-06',
      title: '   ',
    },
  })
  assert.equal(invalidResponse.status(), 400)
  const invalidPayload = await invalidResponse.json()
  assert.equal(invalidPayload.error.code, 'VALIDATION_ERROR')
  assert.ok(invalidPayload.error.request_id)

  const missingActorResponse = await apiRequest.get(`${backendUrl}/api/v2/profiles/${profile.id}/tasks`)
  assert.equal(missingActorResponse.status(), 403)
  assert.equal((await missingActorResponse.json()).error.code, 'FORBIDDEN')

  const createResponse = await apiRequest.post(`${backendUrl}/api/v2/tasks`, {
    headers: { 'x-actor-id': profile.id },
    data: {
      cadence: 'day',
      kind: 'positive',
      planned_rate: 10,
      planned_score: 3,
      planned_weight: 2,
      profile_id: profile.id,
      sphere_id: null,
      starts_on: '2026-08-06',
      title: 'E2E Task',
    },
  })
  assert.equal(createResponse.status(), 201)
  const createdTask = await createResponse.json()
  assert.match(createdTask.id, /^[0-9a-f-]{36}$/i)
  assert.equal(createdTask.profile_id, profile.id)
  assert.equal(createdTask.status, 'planned')
  assert.equal(createdTask.sphere_id, null)

  const actorHeaders = { 'x-actor-id': profile.id }
  const listResponse = await apiRequest.get(`${backendUrl}/api/v2/profiles/${profile.id}/tasks`, { headers: actorHeaders })
  assert.equal(listResponse.status(), 200)
  assert.ok((await listResponse.json()).some((task) => task.id === createdTask.id))

  const detailResponse = await apiRequest.get(`${backendUrl}/api/v2/tasks/${createdTask.id}`, { headers: actorHeaders })
  assert.equal(detailResponse.status(), 200)
  assert.deepEqual(await detailResponse.json(), createdTask)

  const updateResponse = await apiRequest.patch(`${backendUrl}/api/v2/tasks/${createdTask.id}`, {
    headers: actorHeaders,
    data: {
      planned_score: 4,
      sphere_id: null,
      status: 'archived',
      title: 'E2E Updated Task',
    },
  })
  assert.equal(updateResponse.status(), 200)
  const updatedTask = await updateResponse.json()
  assert.equal(updatedTask.title, 'E2E Updated Task')
  assert.equal(updatedTask.planned_score, 4)
  assert.equal(updatedTask.sphere_id, null)
  assert.equal(updatedTask.status, 'archived')

  const deleteResponse = await apiRequest.delete(`${backendUrl}/api/v2/tasks/${createdTask.id}`, { headers: actorHeaders })
  assert.equal(deleteResponse.status(), 204)
  assert.equal(await deleteResponse.text(), '')

  const missingResponse = await apiRequest.get(`${backendUrl}/api/v2/tasks/${createdTask.id}`, { headers: actorHeaders })
  assert.equal(missingResponse.status(), 404)
  assert.equal((await missingResponse.json()).error.code, 'NOT_FOUND')

  const finalListResponse = await apiRequest.get(`${backendUrl}/api/v2/profiles/${profile.id}/tasks`, { headers: actorHeaders })
  assert.equal(finalListResponse.status(), 200)
  assert.equal((await finalListResponse.json()).some((task) => task.id === createdTask.id), false)
}

async function seedQuestBoardScenario(apiRequest, profileId) {
  const actorHeaders = { 'x-actor-id': profileId }
  const sphereResponse = await apiRequest.post(`${backendUrl}/api/v2/spheres`, {
    data: {
      name: 'Quest Board Focus',
      weight: 4,
    },
  })
  assert.equal(sphereResponse.status(), 201)
  const sphere = await sphereResponse.json()

  const taskDefinitions = [
    {
      cadence: 'day',
      kind: 'positive',
      planned_rate: 10,
      planned_score: 3,
      planned_weight: 2,
      sphere_id: sphere.id,
      title: 'Morning Focus Ritual',
    },
    {
      cadence: 'week',
      kind: 'positive',
      planned_rate: 30,
      planned_score: 4,
      planned_weight: 3,
      sphere_id: sphere.id,
      title: 'Weekly Finance Review',
    },
    {
      cadence: 'month',
      kind: 'negative',
      planned_rate: 15,
      planned_score: 5,
      planned_weight: 1,
      sphere_id: null,
      title: 'Monthly Declutter',
    },
    {
      cadence: 'year',
      kind: 'positive',
      planned_rate: 100,
      planned_score: 5,
      planned_weight: 5,
      sphere_id: null,
      title: 'Annual Vision Quest',
    },
  ]

  const tasks = []
  for (const definition of taskDefinitions) {
    const response = await apiRequest.post(`${backendUrl}/api/v2/tasks`, {
      headers: actorHeaders,
      data: {
        ...definition,
        profile_id: profileId,
        starts_on: '2026-08-06',
      },
    })
    assert.equal(response.status(), 201)
    tasks.push(await response.json())
  }

  for (const [task, status] of [
    [tasks[1], 'archived'],
    [tasks[2], 'skipped'],
  ]) {
    const response = await apiRequest.patch(`${backendUrl}/api/v2/tasks/${task.id}`, {
      headers: actorHeaders,
      data: { status },
    })
    assert.equal(response.status(), 200)
  }
}

async function seedEpic02Scenario(apiRequest) {
  const profileResponse = await apiRequest.post(`${backendUrl}/api/v2/profiles`, { data: { birth_date: '1990-01-01', full_name: 'Epic 02 Hero', occupation: 'adventurer', timezone: 'Europe/Samara' } })
  assert.equal(profileResponse.status(), 201)
  const profile = await profileResponse.json()
  const headers = { 'x-actor-id': profile.id }
  const taskResponse = await apiRequest.post(`${backendUrl}/api/v2/tasks`, { headers, data: { cadence: 'day', kind: 'positive', planned_rate: 80, planned_score: 4, planned_weight: 5, profile_id: profile.id, sphere_id: null, starts_on: new Date().toISOString().slice(0, 10), title: 'API Execution Quest' } })
  assert.equal(taskResponse.status(), 201)
  const task = await taskResponse.json()

  const forbidden = await apiRequest.post(`${backendUrl}/api/v2/tasks/${task.id}/executions`, { data: { actual_score: 5, actual_rate: 90 } })
  assert.equal(forbidden.status(), 403)
  const invalid = await apiRequest.post(`${backendUrl}/api/v2/tasks/${task.id}/executions`, { headers, data: { actual_score: 0, actual_rate: 101 } })
  assert.equal(invalid.status(), 400)
  const createdResponse = await apiRequest.post(`${backendUrl}/api/v2/tasks/${task.id}/executions`, { headers, data: { actual_score: 5, actual_rate: 90 } })
  assert.equal(createdResponse.status(), 201)
  const execution = await createdResponse.json()
  const uiTaskResponse = await apiRequest.post(`${backendUrl}/api/v2/tasks`, { headers, data: { cadence: 'day', kind: 'positive', planned_rate: 80, planned_score: 4, planned_weight: 5, profile_id: profile.id, sphere_id: null, starts_on: new Date().toISOString().slice(0, 10), title: 'Deep Work Quest' } })
  assert.equal(uiTaskResponse.status(), 201)
  const uiTask = await uiTaskResponse.json()
  const errorTaskResponse = await apiRequest.post(`${backendUrl}/api/v2/tasks`, { headers, data: { cadence: 'day', kind: 'positive', planned_rate: 80, planned_score: 3, planned_weight: 1, profile_id: profile.id, sphere_id: null, starts_on: new Date().toISOString().slice(0, 10), title: 'Error Feedback Quest' } })
  assert.equal(errorTaskResponse.status(), 201)
  const listResponse = await apiRequest.get(`${backendUrl}/api/v2/profiles/${profile.id}/executions`, { headers })
  assert.equal(listResponse.status(), 200)
  assert.ok((await listResponse.json()).some((item) => item.id === execution.id))
  const detailResponse = await apiRequest.get(`${backendUrl}/api/v2/executions/${execution.id}`, { headers })
  assert.equal(detailResponse.status(), 200)
  assert.deepEqual(await detailResponse.json(), execution)
  const balanceResponse = await apiRequest.get(`${backendUrl}/api/v2/profiles/${profile.id}/balances`, { headers })
  assert.equal(balanceResponse.status(), 200)
  const balances = await balanceResponse.json()
  assert.equal(balances.at(-1).actual_weight, 5)
  assert.equal(balances.at(-1).balance_after, 5)
  const levelsResponse = await apiRequest.get(`${backendUrl}/api/v2/profiles/${profile.id}/levels`, { headers })
  assert.equal(levelsResponse.status(), 200)
  const levels = await levelsResponse.json()
  assert.equal(levels.length, 10)
  assert.equal(levels[0].code, 'x1')
  const tempLevelResponse = await apiRequest.post(`${backendUrl}/api/v2/profiles/${profile.id}/levels`, { headers, data: { code: 'qa-level', ordinal: 11, min_balance: 50, target_planned_score: 5, target_planned_rate: 100 } })
  assert.equal(tempLevelResponse.status(), 201)
  const tempLevel = await tempLevelResponse.json()
  const patchedLevelResponse = await apiRequest.patch(`${backendUrl}/api/v2/levels/${tempLevel.id}`, { headers, data: { code: 'qa-level-updated', min_balance: 55 } })
  assert.equal(patchedLevelResponse.status(), 200)
  assert.equal((await patchedLevelResponse.json()).code, 'qa-level-updated')
  assert.equal((await apiRequest.delete(`${backendUrl}/api/v2/levels/${tempLevel.id}`, { headers })).status(), 204)
  const dashboardResponse = await apiRequest.get(`${backendUrl}/api/v2/profiles/${profile.id}/dashboard`, { headers })
  assert.equal(dashboardResponse.status(), 200)
  const dashboard = await dashboardResponse.json()
  for (const key of ['profile', 'current_photo', 'current', 'tasks', 'execution_queue', 'task_schedule', 'recent_executions', 'balances', 'levels', 'finalizations']) assert.ok(key in dashboard)
  assert.equal(dashboard.task_schedule.find((item) => item.task_id === task.id)?.availability, 'completed')
  assert.equal(dashboard.task_schedule.find((item) => item.task_id === uiTask.id)?.availability, 'available')
  assert.ok(dashboard.execution_queue.some((item) => item.id === uiTask.id))
  assert.ok(!dashboard.execution_queue.some((item) => item.id === task.id))
  return { profile, task: uiTask }
}

async function advanceExpeditionScenario(apiRequest, profileId, startIndex, count, finalizedDays) {
  const headers = { 'x-actor-id': profileId }
  for (let index = startIndex; index < startIndex + count; index += 1) {
    const taskResponse = await apiRequest.post(`${backendUrl}/api/v2/tasks`, {
      headers,
      data: {
        cadence: 'day', kind: 'positive', planned_rate: 85, planned_score: 4, planned_weight: 1,
        profile_id: profileId, sphere_id: null, starts_on: new Date().toISOString().slice(0, 10),
        title: `Expedition milestone ${index}`,
      },
    })
    assert.equal(taskResponse.status(), 201)
    const task = await taskResponse.json()
    const executionResponse = await apiRequest.post(`${backendUrl}/api/v2/tasks/${task.id}/executions`, {
      headers,
      data: { actual_score: 5, actual_rate: 100 },
    })
    assert.equal(executionResponse.status(), 201)
  }
  for (const date of finalizedDays) {
    const finalizationResponse = await apiRequest.post(`${backendUrl}/api/v2/profiles/${profileId}/days/${date}/finalize`, { headers })
    assert.equal(finalizationResponse.status(), 201)
  }
}

let browser

try {
  await waitFor(`${backendUrl}/health`, 'backend health')
  await waitFor(frontendUrl, 'game dev server')

  browser = await chromium.launch({
    executablePath: chromiumExecutablePath,
    headless: true,
  })

  const context = await browser.newContext({
    viewport: { width: 1440, height: 1100 },
  })
  let page = await context.newPage()

  await page.goto(frontendUrl, { waitUntil: 'networkidle' })
  await gameNavigate(page, 'Лист персонажа')
  await page.getByRole('heading', { name: 'Здесь появится ваш персонаж' }).waitFor()
  await assertNoCriticalAccessibilityViolations(page, 'empty profile')
  await takeScreenshot(page, 'empty-profile.png')

  const initialSpheresResponse = await context.request.get(`${backendUrl}/api/v2/spheres`)
  assert.equal(initialSpheresResponse.status(), 200)
  const starterSpheres = await initialSpheresResponse.json()
  for (const sphere of starterSpheres) {
    const deleteStarterSphereResponse = await context.request.delete(`${backendUrl}/api/v2/spheres/${sphere.id}`)
    assert.equal(deleteStarterSphereResponse.status(), 204)
  }
  await gameNavigate(page, 'Земли жизни')
  await page.reload({ waitUntil: 'networkidle' })
  await page.getByRole('heading', { name: 'Сферы жизни' }).waitFor()
  await page.getByRole('heading', { name: 'Начните с одной важной сферы' }).waitFor()
  await assertNoCriticalAccessibilityViolations(page, 'empty spheres')
  await takeScreenshot(page, 'empty-spheres.png')

  await gameNavigate(page, 'Хроника')
  await page.getByRole('heading', { name: 'В хронике пока тихо' }).waitFor()
  await assertNoCriticalAccessibilityViolations(page, 'empty history')
  await takeScreenshot(page, 'empty-history.png')

  const emptyProfileResponse = await context.request.post(`${backendUrl}/api/v2/profiles`, {
    data: {
      birth_date: '1992-03-14',
      full_name: 'Empty State Hero',
      occupation: 'explorer',
      timezone: 'Europe/Samara',
    },
  })
  assert.equal(emptyProfileResponse.status(), 201)
  const emptyProfile = await emptyProfileResponse.json()
  await page.evaluate((profileId) => {
    localStorage.setItem('x10-game-app', JSON.stringify({ state: { profileId }, version: 0 }))
  }, emptyProfile.id)
  await page.reload({ waitUntil: 'networkidle' })
  await page.getByRole('link', { name: 'Журнал квестов', exact: true }).click()
  await page.getByRole('heading', { name: 'У героя пока нет квестов' }).waitFor()
  await assertNoCriticalAccessibilityViolations(page, 'empty quests')
  await takeScreenshot(page, 'empty-quests.png')

  await page.evaluate(() => localStorage.removeItem('x10-game-app'))
  await runSpheresApiScenario(context.request)
  await runTasksApiScenario(context.request)

  await page.goto(frontendUrl, { waitUntil: 'networkidle' })
  await page.getByRole('heading', { name: 'Выберите героя для путешествия' }).waitFor()
  await takeScreenshot(page, 'dashboard.png')

  await page.getByRole('link', { name: 'Земли жизни', exact: true }).click()
  await page.getByRole('heading', { name: 'Сферы жизни' }).waitFor()
  await page.getByRole('button', { name: 'Добавить сферу' }).click()
  await page.getByText('Введите название сферы.').waitFor()
  await page.getByLabel('Название сферы').fill('E2E UI Focus')
  await page.getByLabel('Вес').fill('4')
  await page.getByRole('button', { name: 'Добавить сферу' }).click()
  await page.getByText('Сфера добавлена. Её вес можно изменить в любой момент.').waitFor()
  await page.getByRole('heading', { name: 'E2E UI Focus', exact: true }).waitFor()
  await page.getByText('вес 4', { exact: true }).waitFor()

  const sphereCard = page
    .getByRole('heading', { name: 'E2E UI Focus', exact: true })
    .locator('xpath=ancestor::div[.//button[normalize-space()="Изменить"]][1]')
  await sphereCard.getByRole('button', { name: 'Изменить' }).click()
  await waitForInputValue(page.getByLabel('Название сферы'), 'E2E UI Focus')
  await waitForInputValue(page.getByLabel('Вес'), '4')
  await page.getByLabel('Название сферы').fill('E2E UI Deep Focus')
  await page.getByLabel('Вес').fill('6')
  await page.getByRole('button', { name: 'Сохранить' }).click()
  await page.getByText('Сфера обновлена. Карта развития стала точнее.').waitFor()
  await page.getByRole('heading', { name: 'E2E UI Deep Focus', exact: true }).waitFor()
  await page.getByText('вес 6', { exact: true }).waitFor()
  await takeScreenshot(page, 'spheres.png')

  await page.getByRole('link', { name: 'Лист персонажа', exact: true }).click()
  await page.getByRole('heading', { name: 'Create the hero sheet' }).waitFor()
  await page.getByRole('heading', { name: 'Reopen an existing hero' }).waitFor()
  await page.getByText('Pick a hero to open their character card.').waitFor()
  await page.getByRole('button', { name: 'Create character' }).click()
  await page.getByText('Full name is required.').waitFor()
  await page.getByText('Birth date is required.').waitFor()
  await page.getByText('Occupation is required.').waitFor()
  await page.getByLabel('Full name').fill('Test Hero')
  await page.getByLabel('Occupation').fill('programmer')
  await page.getByLabel('Birth date').fill('1989-06-27')
  await page.getByLabel('Timezone').fill('Europe/Samara')
  await page.getByLabel('Telegram').fill('@testhero')
  await page.getByLabel('Email').fill('hero@example.com')
  await page.getByRole('button', { name: 'Create character' }).click()
  await page.getByText('Персонаж создан. Теперь можно донастроить карточку и выбрать аватар.').waitFor()
  await page.getByRole('heading', { name: 'Character foundation is live' }).waitFor()
  await page.getByRole('heading', { name: 'Reopen an existing hero' }).waitFor()
  await page.getByRole('heading', { name: 'Test Hero', exact: true }).waitFor()
  await page.getByText('avatar pending', { exact: true }).first().waitFor()
  await page.getByText('gallery empty').waitFor()
  await page.getByText('@testhero').waitFor()
  await page.getByText('hero@example.com').waitFor()
  await page.getByText('current hero saved across refresh').waitFor()

  const editor = page.locator('form').last()
  const saveButton = editor.getByRole('button', { name: 'Save changes' })
  const resetButton = editor.getByRole('button', { name: 'Reset' })

  await editor.getByLabel('Occupation').fill('architect')
  await resetButton.click()
  await assert.equal(await editor.getByLabel('Occupation').inputValue(), 'programmer')

  await editor.getByLabel('Occupation').fill('')
  await editor.getByText('Occupation is required.').waitFor()
  await assert.equal(await saveButton.isDisabled(), true)

  await editor.getByLabel('Occupation').fill('senior programmer')
  await editor.getByLabel('Telegram').fill('')
  await editor.getByLabel('Email').fill('hero+updated@example.com')
  await assert.equal(await saveButton.isDisabled(), false)
  await saveButton.click()
  await page.getByText('Карточка героя обновлена.').waitFor()
  await editor.getByRole('button', { name: 'Saved' }).waitFor()
  await assert.equal(await editor.getByLabel('Occupation').inputValue(), 'senior programmer')
  await page.getByText('hero+updated@example.com').waitFor()

  const avatarOnePath = path.join(tempRoot, 'avatar-one.png')
  const avatarTwoPath = path.join(tempRoot, 'avatar-two.png')
  await fs.writeFile(avatarOnePath, pngBuffer())
  await fs.writeFile(avatarTwoPath, pngBuffer())
  const avatarOneTile = page
    .getByText('avatar-one.png', { exact: true })
    .locator('xpath=ancestor::div[.//button[normalize-space()="Remove"]][1]')
  const avatarTwoTile = page
    .getByText('avatar-two.png', { exact: true })
    .locator('xpath=ancestor::div[.//button[normalize-space()="Remove"]][1]')

  await page.locator('input[type="file"]').setInputFiles(avatarOnePath)
  await page.getByText('Фото загружено. Теперь его можно выбрать как основной аватар.').waitFor()
  await page.getByText('1 photo(s)').waitFor()
  await page.getByRole('button', { name: 'Use as avatar' }).click()
  await page.getByText('Аватар обновлён.').waitFor()
  await page.getByText('avatar ready', { exact: true }).first().waitFor()
  await avatarOneTile.getByRole('button', { name: 'Selected' }).waitFor()
  await avatarOneTile.getByRole('button', { name: 'Remove' }).click()
  await page.getByText('Сначала выбери другой аватар или загрузить новый. Активное фото backend пока не даёт удалить безопасно.').waitFor()
  await page.getByText('1 photo(s)').waitFor()

  await page.locator('input[type="file"]').setInputFiles(avatarTwoPath)
  await page.getByText('2 photo(s)').waitFor()
  await avatarTwoTile.getByRole('button', { name: 'Use as avatar' }).click()
  await page.getByText('Аватар обновлён.').waitFor()
  await avatarTwoTile.getByRole('button', { name: 'Selected' }).waitFor()
  await avatarOneTile.getByRole('button', { name: 'Remove' }).click()
  await page.getByText('Фото удалено из галереи.').waitFor()
  await page.getByText('1 photo(s)').waitFor()
  await takeScreenshot(page, 'character.png')

  await page.reload({ waitUntil: 'networkidle' })
  await page.getByRole('heading', { name: 'Character foundation is live' }).waitFor()
  await page.getByRole('heading', { name: 'Test Hero', exact: true }).waitFor()
  const reloadedEditor = page.locator('form').last()
  await assert.equal(await reloadedEditor.getByLabel('Occupation').inputValue(), 'senior programmer')
  await page.getByText('hero+updated@example.com').waitFor()
  await page.getByText('1 photo(s)').waitFor()
  await page.getByText('avatar ready', { exact: true }).first().waitFor()
  await takeScreenshot(page, 'character-after-reload.png')

  await page.getByRole('button', { name: 'Create another' }).click()
  await page.getByRole('heading', { name: 'Create the hero sheet' }).waitFor()
  const savedHeroesSelect = page.getByLabel('Saved heroes')
  const savedHeroOptions = await savedHeroesSelect.locator('option').evaluateAll((options) =>
    options.map((option) => ({
      label: option.label,
      value: option.value,
    })),
  )
  const testHeroOption = savedHeroOptions.find((option) => option.label.includes('Test Hero · senior programmer'))
  assert.ok(testHeroOption?.value, 'Expected Test Hero to appear in the saved heroes roster.')
  await savedHeroesSelect.selectOption(testHeroOption.value)
  await page.getByRole('button', { name: 'Continue with selected hero' }).click()
  await page.getByRole('heading', { name: 'Character foundation is live' }).waitFor()
  await page.getByRole('heading', { name: 'Test Hero', exact: true }).waitFor()
  const reopenedEditor = page.locator('form').last()
  await assert.equal(await reopenedEditor.getByLabel('Occupation').inputValue(), 'senior programmer')
  await page.getByText('1 photo(s)').waitFor()

  await page.getByRole('button', { name: 'Create another' }).click()
  await page.getByRole('heading', { name: 'Create the hero sheet' }).waitFor()
  await page.getByLabel('Full name').fill('Switch Hero')
  await page.getByLabel('Occupation').fill('designer')
  await page.getByLabel('Birth date').fill('1991-02-14')
  await page.getByLabel('Timezone').fill('Europe/Samara')
  await page.getByRole('button', { name: 'Create character' }).click()
  await page.getByText('Персонаж создан. Теперь можно донастроить карточку и выбрать аватар.').waitFor()
  await page.getByRole('heading', { name: 'Switch Hero', exact: true }).waitFor()

  const rosterWhileLoaded = page.getByLabel('Saved heroes')
  const loadedRosterOptions = await rosterWhileLoaded.locator('option').evaluateAll((options) =>
    options.map((option) => ({
      label: option.label,
      value: option.value,
    })),
  )
  const reopenedHeroOption = loadedRosterOptions.find((option) => option.label.includes('Test Hero · senior programmer'))
  assert.ok(reopenedHeroOption?.value, 'Expected roster to keep Test Hero available while another profile is open.')
  await rosterWhileLoaded.selectOption(reopenedHeroOption.value)
  await page.getByRole('button', { name: 'Open selected hero' }).click()
  await page.getByRole('heading', { name: 'Test Hero', exact: true }).waitFor()
  const switchedEditor = page.locator('form').last()
  await waitForInputValue(switchedEditor.getByLabel('Occupation'), 'senior programmer')
  await page.getByText('hero+updated@example.com').waitFor()

  const profilesResponse = await context.request.get(`${backendUrl}/api/v2/profiles`)
  assert.equal(profilesResponse.status(), 200)
  const profiles = await profilesResponse.json()
  const activeHero = profiles.find((profile) => profile.full_name === 'Test Hero')
  assert.ok(activeHero?.id, 'Expected Test Hero to be available before seeding the Quest Board.')
  await seedQuestBoardScenario(context.request, activeHero.id)

  await page.getByRole('link', { name: 'Журнал квестов', exact: true }).click()
  await page.getByRole('heading', { name: 'Доска квестов' }).waitFor()
  await page.getByRole('heading', { name: 'Добавить следующий шаг' }).waitFor()
  await takeScreenshot(page, 'quest-create-form.png')
  await page.getByRole('button', { name: 'Создать квест' }).click()
  await page.getByText('Введите название квеста.').waitFor()
  await page.getByLabel('Название квеста').fill('UI Created Quest')
  await page.getByLabel('Плановые очки').fill('4')
  await page.getByLabel('Плановая ставка').fill('25')
  await page.getByRole('button', { name: 'Создать квест' }).click()
  await page.getByText('Квест добавлен. Новый шаг уже появился в журнале.').waitFor()
  await page.getByRole('heading', { name: 'UI Created Quest', exact: true }).waitFor()
  await assertNoCriticalAccessibilityViolations(page, 'create quest form')
  await takeScreenshot(page, 'quest-created.png')
  await page.getByText('В журнале: 5 из 5 квестов.').waitFor()
  await page.getByRole('heading', { name: 'Morning Focus Ritual', exact: true }).waitFor()
  await page.getByRole('heading', { name: 'Weekly Finance Review', exact: true }).waitFor()
  await page.getByRole('heading', { name: 'Monthly Declutter', exact: true }).waitFor()
  await page.getByRole('heading', { name: 'Annual Vision Quest', exact: true }).waitFor()

  let uiQuestCard = page.getByRole('heading', { name: 'UI Created Quest', exact: true }).locator('xpath=ancestor::div[.//button[normalize-space()="Редактировать"]][1]')
  await uiQuestCard.getByRole('button', { name: 'Редактировать' }).click()
  const editDialog = page.getByRole('dialog', { name: 'Редактировать: UI Created Quest' })
  await editDialog.waitFor()
  await assert.equal(await editDialog.getByLabel('Название квеста в редакторе').evaluate((element) => element === document.activeElement), true)
  await editDialog.getByLabel('Название квеста в редакторе').fill('UI Edited Quest')
  await editDialog.getByLabel('Плановые очки в редакторе').fill('5')
  if (!(await editDialog.getByLabel('Дата начала в редакторе').inputValue())) {
    await editDialog.getByLabel('Дата начала в редакторе').fill(new Date().toISOString().slice(0, 10))
  }
  await assertNoCriticalAccessibilityViolations(page, 'edit quest dialog')
  await takeScreenshot(page, 'quest-edit-dialog.png')
  await editDialog.getByRole('button', { name: 'Сохранить изменения' }).click()
  await page.getByText('Квест обновлён. Маршрут героя стал точнее.').waitFor()
  await page.getByRole('heading', { name: 'UI Edited Quest', exact: true }).waitFor()
  await takeScreenshot(page, 'quest-edited.png')

  uiQuestCard = page.getByRole('heading', { name: 'UI Edited Quest', exact: true }).locator('xpath=ancestor::div[.//button[normalize-space()="Редактировать"]][1]')
  await uiQuestCard.getByRole('button', { name: 'В архив' }).click()
  const archiveDialog = page.getByRole('dialog', { name: 'Архивировать квест?' })
  await archiveDialog.waitFor()
  await assertNoCriticalAccessibilityViolations(page, 'archive quest confirmation')
  await takeScreenshot(page, 'quest-archive-confirmation.png')
  await archiveDialog.getByRole('button', { name: 'Оставить активным' }).click()
  await assert.equal(await archiveDialog.count(), 0)
  await uiQuestCard.getByRole('button', { name: 'В архив' }).click()
  await page.getByRole('dialog', { name: 'Архивировать квест?' }).getByRole('button', { name: 'Архивировать' }).click()
  await page.getByText('Квест перенесён в архив. Его история остаётся с героем.').waitFor()
  await page.getByRole('heading', { name: 'UI Edited Quest', exact: true }).waitFor()
  await assert.equal(await uiQuestCard.getByRole('button', { name: 'В архив' }).count(), 0)
  await takeScreenshot(page, 'quest-archived.png')
  await takeScreenshot(page, 'quests.png')

  const questFilters = page.getByRole('heading', { name: 'Доска квестов' }).locator('xpath=ancestor::div[.//select][1]')
  await questFilters.getByLabel('Сфера').selectOption({ label: 'Quest Board Focus' })
  await page.getByText('В журнале: 2 из 5 квестов.').waitFor()
  await page.getByRole('heading', { name: 'Morning Focus Ritual', exact: true }).waitFor()
  await assert.equal(await page.getByRole('heading', { name: 'Monthly Declutter', exact: true }).count(), 0)

  await questFilters.getByLabel('Сфера').selectOption('all')
  await questFilters.getByLabel('Тип').selectOption('negative')
  await page.getByText('В журнале: 1 из 5 квестов.').waitFor()
  await page.getByRole('heading', { name: 'Monthly Declutter', exact: true }).waitFor()

  await questFilters.getByLabel('Тип').selectOption('all')
  await questFilters.getByLabel('Статус').selectOption('archived')
  await page.getByRole('heading', { name: 'Weekly Finance Review', exact: true }).waitFor()
  await assert.equal(await page.getByRole('heading', { name: 'Morning Focus Ritual', exact: true }).count(), 0)

  await questFilters.getByLabel('Статус').selectOption('all')
  await questFilters.getByLabel('Ритм').selectOption('year')
  await page.getByRole('heading', { name: 'Annual Vision Quest', exact: true }).waitFor()
  await takeScreenshot(page, 'quests-filtered.png')

  await page.getByRole('link', { name: 'Хроника', exact: true }).click()
  await page.getByRole('heading', { name: 'Хроника прогресса' }).waitFor()
  await takeScreenshot(page, 'history.png')

  await page.getByRole('link', { name: 'Начало пути', exact: true }).click()
  await page.getByRole('heading', { name: 'Знакомство с Life RPG' }).waitFor()
  await takeScreenshot(page, 'onboarding.png')

  const epic02 = await seedEpic02Scenario(context.request)
  await page.close()
  await context.addInitScript((profileId) => localStorage.setItem('x10-game-app', JSON.stringify({ state: { profileId }, version: 0 })), epic02.profile.id)
  page = await context.newPage()
  await page.goto(`${frontendUrl}?scenario=epic02`, { waitUntil: 'networkidle' })
  try {
    await page.getByRole('heading', { name: 'Путь Epic 02 Hero' }).waitFor()
  } catch (error) {
    const storedState = await page.evaluate(() => localStorage.getItem('x10-game-app')).catch(() => '<unavailable>')
    const pageContent = await page.content().catch(() => '<unavailable>')
    throw new Error(`Epic 02 Dashboard did not load at ${page.url()}. Stored state: ${storedState}. Page: ${pageContent.slice(0, 2_000)}`, { cause: error })
  }
  await page.getByRole('heading', { name: 'Уровень x2', exact: true }).waitFor()
  await page.getByText('Маршрут: 5 шага').waitFor()
  await assertNoCriticalAccessibilityViolations(page, 'epic 02 dashboard')
  await page.getByRole('heading', { name: 'Вокзал экспедиции', exact: true }).waitFor()
  await page.getByRole('heading', { name: 'Лагерь', exact: true }).waitFor()
  await takeScreenshot(page, '07-01-expedition-campfire.png')
  for (const name of ['02-01-execution-api.png', '02-03-balance-history.png', '02-04-levels-api.png', '02-05-level-progress.png', '02-06-dashboard-api.png', '02-07-dashboard-mvp.png', '02-08-economy-explanation.png']) await takeScreenshot(page, name)
  const questPanel = page.getByRole('heading', { name: 'Deep Work Quest' }).locator('xpath=ancestor::div[.//button[normalize-space()="Отправиться"]][1]')
  await questPanel.getByRole('button', { name: 'Отправиться' }).click()
  const completionDialog = page.getByRole('dialog', { name: 'Выполнить: Deep Work Quest' })
  await completionDialog.waitFor()
  await completionDialog.getByLabel('Оценка результата').fill('5')
  await completionDialog.getByLabel('Процент выполнения').fill('90')
  await assertNoCriticalAccessibilityViolations(page, 'complete quest dialog')
  await takeScreenshot(page, '02-02-complete-quest-dialog.png')
  await completionDialog.getByRole('button', { name: 'Завершить квест' }).click()
  await page.getByRole('heading', { name: 'Уровень x3', exact: true }).waitFor()
  await page.route('**/api/v2/tasks/*/executions', (route) => route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ error: { code: 'INTERNAL_ERROR', message: 'Test failure' } }) }))
  const errorQuestPanel = page.getByRole('heading', { name: 'Error Feedback Quest' }).locator('xpath=ancestor::div[.//button[normalize-space()="Отправиться"]][1]')
  await errorQuestPanel.getByRole('button', { name: 'Отправиться' }).click()
  await page.getByRole('dialog', { name: 'Выполнить: Error Feedback Quest' }).getByRole('button', { name: 'Завершить квест' }).click()
  await page.getByRole('alert').filter({ hasText: /500|Test failure/ }).first().waitFor()
  await takeScreenshot(page, '02-09-error-toast.png')
  await page.unroute('**/api/v2/tasks/*/executions')
  await advanceExpeditionScenario(context.request, epic02.profile.id, 1, 3, ['2026-08-01', '2026-08-02'])
  await page.reload({ waitUntil: 'networkidle' })
  await page.getByRole('heading', { name: 'Затерянные руины', exact: true }).waitFor()
  await takeScreenshot(page, '07-02-expedition-ruins.png')
  await advanceExpeditionScenario(context.request, epic02.profile.id, 4, 7, ['2026-08-03', '2026-08-04', '2026-08-05'])
  await page.reload({ waitUntil: 'networkidle' })
  await page.getByRole('heading', { name: 'Маяк', exact: true }).waitFor()
  await takeScreenshot(page, '07-03-expedition-beacon.png')
  await page.getByRole('link', { name: 'Хроника', exact: true }).click()
  await page.getByRole('heading', { name: 'Хроника прогресса' }).waitFor()
  await page.getByRole('heading', { name: 'Фильтры' }).waitFor()
  await takeScreenshot(page, '03-06-history-api-hooks.png')
  await takeScreenshot(page, '03-07-progress-history-page.png')
  await takeScreenshot(page, '03-08-history-filters.png')
  await page.getByRole('link', { name: 'Путь героя', exact: true }).click()
  await page.getByRole('heading', { name: 'Путь Epic 02 Hero' }).waitFor()
  await page.getByRole('heading', { name: 'Квесты дня' }).waitFor()
  await takeScreenshot(page, '03-01-cadence-helpers.png')
  await takeScreenshot(page, '03-02-today-quests.png')
  await takeScreenshot(page, '03-03-day-finalization-api.png')
  await takeScreenshot(page, '03-04-day-finalization-ui.png')
  await takeScreenshot(page, '03-05-day-state-model.png')
  await takeScreenshot(page, '04-01-phaser-setup.png')
  await takeScreenshot(page, '04-02-game-map-component.png')
  await takeScreenshot(page, '04-03-life-map-scene.png')
  await takeScreenshot(page, '04-04-react-phaser-events.png')
  await takeScreenshot(page, '04-05-quest-completed-animation.png')
  await takeScreenshot(page, '04-06-xp-animation.png')
  await takeScreenshot(page, '04-07-level-up-animation.png')
  await takeScreenshot(page, '04-08-sphere-highlighting.png')
  await takeScreenshot(page, '02-09-success-toasts.png')
  await takeScreenshot(page, '02-10-mvp-cycle-passed.png')
  await takeScreenshot(page, 'dashboard-after-profile.png')

  await browser.close()
  console.log(`game e2e passed against ${frontendUrl}`)
} finally {
  await Promise.allSettled([
    browser?.close(),
    stopProcess(frontend),
    stopProcess(backend),
  ])
}
