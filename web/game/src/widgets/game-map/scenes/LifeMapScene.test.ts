import { describe, expect, it, vi } from 'vitest'
import { createGameEventBus } from '../../../shared/lib/game-event-bus'
import type { ProfileId } from '../../../shared/model/app-state'
import { LifeMapScene } from './LifeMapScene'

const phaser = vi.hoisted(() => {
  type Handler = () => void

  class Scene {
    private readonly handlers = new Map<string, Handler>()
    sys = { isActive: () => true }
    cameras = { main: { setBackgroundColor: vi.fn() } }
    add: null | {
      circle: ReturnType<typeof vi.fn>
      container: ReturnType<typeof vi.fn>
      line: ReturnType<typeof vi.fn>
      rectangle: ReturnType<typeof vi.fn>
      text: ReturnType<typeof vi.fn>
    } = {
      circle: vi.fn(() => ({ destroy: vi.fn(), setStrokeStyle: vi.fn().mockReturnThis() })),
      container: vi.fn(() => ({ destroy: vi.fn(), setPosition: vi.fn() })),
      line: vi.fn(() => ({ setLineWidth: vi.fn().mockReturnThis() })),
      rectangle: vi.fn(() => ({ setStrokeStyle: vi.fn().mockReturnThis() })),
      text: vi.fn(() => ({ destroy: vi.fn() })),
    }
    tweens = { add: vi.fn() }
    events = {
      emit: (eventName: string) => this.handlers.get(eventName)?.(),
      once: (eventName: string, handler: Handler) => this.handlers.set(eventName, handler),
    }
  }

  return { Scene }
})

vi.mock('phaser', () => ({
  default: {
    Scene: phaser.Scene,
    Scenes: { Events: { DESTROY: 'destroy', SHUTDOWN: 'shutdown' } },
  },
}))

describe('LifeMapScene lifecycle', () => {
  it.each(['destroy', 'shutdown'])('does not receive visual events after Phaser emits %s', (lifecycleEvent) => {
    const bus = createGameEventBus()
    const scene = new LifeMapScene(bus)
    const destroyedScene = scene as unknown as { add: null }

    scene.create()
    scene.events.emit(lifecycleEvent)
    destroyedScene.add = null

    expect(() =>
      bus.emit('day:finalized', {
        completedQuestIds: [],
        date: '2026-08-12',
        finalizationId: 'finalization-1',
        profileId: 'profile-1' as ProfileId,
      }),
    ).not.toThrow()
  })
})
