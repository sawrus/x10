import { describe, expect, it, vi } from 'vitest'
import { createGameEventBus } from './game-event-bus'

describe('game event bus', () => {
  it('delivers typed events and unsubscribes', () => {
    const bus = createGameEventBus(); const handler = vi.fn(); const off = bus.on('sphere:highlight', handler)
    bus.emit('sphere:highlight', { active: true, sphereId: null, source: 'system' }); off(); bus.emit('sphere:highlight', { active: true, sphereId: 'sphere' })
    expect(handler).toHaveBeenCalledTimes(1); expect(handler).toHaveBeenCalledWith(expect.objectContaining({ sphereId: null }))
  })
})
