import { render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { ProfileDashboard } from '../../entities/profile'
import type { Sphere } from '../../entities/sphere'
import { gameEventBus } from '../../shared/lib/game-event-bus'
import { GameMap } from './GameMap'
import { LifeMapScene } from './scenes/LifeMapScene'

const phaser = vi.hoisted(() => {
  const games: Array<{ destroy: ReturnType<typeof vi.fn> }> = []
  class Scene {
    sys = { isActive: () => false }
  }
  class Game {
    destroy = vi.fn()
    constructor() { games.push(this) }
  }
  return { Game, Scene, games }
})

vi.mock('phaser', () => ({ default: { AUTO: 'AUTO', Game: phaser.Game, Scene: phaser.Scene, Scale: { FIT: 'FIT', CENTER_BOTH: 'CENTER_BOTH' }, Scenes: { Events: { DESTROY: 'destroy', SHUTDOWN: 'shutdown' } } } }))

const dashboard = {
  current: { balance_score: 5, current_level: 'x2', current_level_id: 'level-2' },
  levels: [{ id: 'level-2', code: 'x2' }],
  campaign: { current_chapter: 'campfire', unique_quest_count: 0, finalized_day_count: 0, artifacts: [] },
} as unknown as ProfileDashboard
const sphere = { id: 'sphere-1', name: 'Здоровье', weight: 3 } as Sphere

describe('GameMap lifecycle', () => {
  afterEach(() => { phaser.games.length = 0; vi.restoreAllMocks() })

  it('creates one Phaser game across rerenders and destroys it with subscriptions on unmount', () => {
    const unsubscribe = vi.fn()
    const dispose = vi.spyOn(LifeMapScene.prototype, 'dispose')
    vi.spyOn(gameEventBus, 'on').mockImplementation(() => unsubscribe)
    const view = render(<GameMap dashboard={dashboard} profileId="profile-1" spheres={[sphere]} />)
    view.rerender(<GameMap dashboard={{ ...dashboard, current: { ...dashboard.current, balance_score: 6 } }} profileId="profile-1" spheres={[sphere, { ...sphere, id: 'sphere-2' }]} />)

    expect(phaser.games).toHaveLength(1)
    expect(gameEventBus.on).toHaveBeenCalledTimes(5)
    view.unmount()
    expect(dispose).toHaveBeenCalledTimes(1)
    expect(phaser.games[0].destroy).toHaveBeenCalledWith(true)
    expect(unsubscribe).toHaveBeenCalledTimes(5)
  })
})
