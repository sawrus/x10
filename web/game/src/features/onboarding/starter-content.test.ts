import { describe, expect, it } from 'vitest'
import { starterQuestPack, starterSpheres } from './starter-content'

describe('starter content', () => {
  it('contains ten spheres and fifty mapped quests', () => {
    expect(starterSpheres).toHaveLength(10); expect(starterQuestPack).toHaveLength(50)
    expect(starterQuestPack.every((quest) => starterSpheres.some((sphere) => sphere === quest.sphere))).toBe(true)
    expect(starterQuestPack.some((quest) => quest.kind === 'negative')).toBe(true)
  })
})
