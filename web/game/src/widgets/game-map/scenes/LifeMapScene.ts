import Phaser from 'phaser'
import type { CampaignState } from '../../../entities/profile'
import type { Sphere } from '../../../entities/sphere'
import type { Task } from '../../../entities/task'
import type { TypedGameEventBus } from '../../../shared/lib/game-event-bus'

type QuestPoint = Pick<Task, 'id' | 'sphere_id' | 'title'>

/** A visual-only 2.5D scene. Campaign decisions stay on the server. */
export class LifeMapScene extends Phaser.Scene {
  private readonly bus: TypedGameEventBus
  private busSubscriptions: Array<() => void> = []
  private spheres: readonly Sphere[] = []
  private campaign: CampaignState | null = null
  private questPoints: readonly QuestPoint[] = []
  private onQuestSelected: ((questId: string) => void) | null = null
  private scenery: Phaser.GameObjects.GameObject[] = []
  private questObjects: Phaser.GameObjects.GameObject[] = []
  private hero: Phaser.GameObjects.Container | null = null
  private message: Phaser.GameObjects.Text | null = null

  constructor(bus: TypedGameEventBus) { super('life-map'); this.bus = bus }
  setSpheres(spheres: readonly Sphere[]) { this.spheres = spheres; if (this.sys?.isActive()) this.renderStation() }
  setCampaign(campaign: CampaignState) { this.campaign = campaign; if (this.sys?.isActive()) this.renderStation() }
  setQuestPoints(points: readonly QuestPoint[], onQuestSelected: (questId: string) => void) { this.questPoints = points; this.onQuestSelected = onQuestSelected; if (this.sys?.isActive()) this.renderQuestPoints() }

  create() {
    this.cameras.main.setBackgroundColor('#11131a')
    this.renderStation()
    this.dispose()
    this.busSubscriptions = [
      this.bus.on('quest:completed', () => this.moveHeroToPlatform('Сделано. Поезд ждёт следующую историю.')),
      this.bus.on('balance:changed', ({ delta }) => this.showMessage(`${delta >= 0 ? '+' : ''}${delta} к ритму пути`)),
      this.bus.on('level:up', ({ nextLevelCode }) => this.showMessage(`Открыта новая глава: ${nextLevelCode}`)),
      this.bus.on('day:finalized', () => this.showMessage('Станция затихает до следующего дня.')),
      this.bus.on('sphere:highlight', ({ sphereId }) => this.highlightPoint(sphereId)),
    ]
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.dispose())
    this.events.once(Phaser.Scenes.Events.DESTROY, () => this.dispose())
  }

  dispose() { this.busSubscriptions.splice(0).forEach((unsubscribe) => unsubscribe()) }

  private renderStation() {
    if (!this.sys?.isActive()) return
    this.scenery.splice(0).forEach((object) => object.destroy())
    this.questObjects.splice(0).forEach((object) => object.destroy())
    this.hero?.destroy(); this.hero = null; this.message?.destroy(); this.message = null
    const add = this.add
    const chapter = this.campaign?.current_chapter ?? 'campfire'
    const chapterLabel = chapter === 'beacon' ? 'III · СВЕТ МАЯКА' : chapter === 'ruins' ? 'II · СТАРЫЕ РЕЛЬСЫ' : 'I · ПЕРВЫЙ БИЛЕТ'
    const put = <T extends Phaser.GameObjects.GameObject>(object: T) => { this.scenery.push(object); return object }

    put(add.rectangle(480, 270, 960, 540, 0x141922))
    put(add.rectangle(480, 105, 960, 210, 0x27384b))
    put(add.circle(778, 84, 42, chapter === 'beacon' ? 0xfde68a : 0xd6e9f5, 0.9))
    put(add.rectangle(480, 236, 960, 72, 0x1b2731))
    put(add.rectangle(480, 363, 960, 180, 0x8d7760))
    put(add.rectangle(480, 407, 960, 18, 0x2b3034))
    put(add.rectangle(480, 439, 960, 8, 0xe0b86a, 0.65))
    put(add.rectangle(480, 469, 960, 8, 0xe0b86a, 0.65))
    for (let x = 70; x < 940; x += 105) put(add.rectangle(x, 454, 6, 105, 0x392f2b))
    put(add.rectangle(200, 251, 245, 186, 0x343743).setStrokeStyle(3, 0x8d7b5e))
    put(add.rectangle(200, 207, 220, 36, 0x1d202a))
    put(add.text(108, 197, 'МАСТЕРСКАЯ', { color: '#f5d18b', fontSize: '16px', fontStyle: 'bold', letterSpacing: 2 }))
    put(add.rectangle(716, 260, 347, 147, 0x47515d).setStrokeStyle(3, 0xc8aa76))
    for (let x = 590; x < 850; x += 55) put(add.rectangle(x, 245, 37, 46, 0x1d2936).setStrokeStyle(2, 0x9eb6c2))
    put(add.text(625, 314, 'ЭКСПРЕСС «СЕВЕР»', { color: '#f8e4b0', fontSize: '17px', fontStyle: 'bold', letterSpacing: 1 }))
    put(add.rectangle(480, 143, 2, 130, 0x0c1118, 0.85))
    put(add.text(34, 22, 'ВОКЗАЛ ЭКСПЕДИЦИИ', { color: '#f5d18b', fontSize: '20px', fontStyle: 'bold', letterSpacing: 2 }))
    put(add.text(36, 52, `${chapterLabel} · Вокзал помнит каждый честный шаг`, { color: '#c7d4d9', fontSize: '13px' }))
    this.hero = add.container(435, 350, [add.circle(0, -22, 12, 0xe3ba8f), add.rectangle(0, 2, 23, 40, 0x344f62), add.rectangle(-15, 21, 8, 25, 0x202a36), add.rectangle(15, 21, 8, 25, 0x202a36)])
    this.scenery.push(this.hero)
    this.message = add.text(34, 492, 'Подойдите к светящейся точке — там ждёт следующий реальный квест.', { color: '#f7e7bf', fontSize: '14px', wordWrap: { width: 885 } })
    this.scenery.push(this.message)
    this.renderQuestPoints()
  }

  private renderQuestPoints() {
    if (!this.sys?.isActive()) return
    this.questObjects.splice(0).forEach((object) => object.destroy())
    const targets = [{ x: 205, y: 334, label: 'Мастерская' }, { x: 708, y: 351, label: 'Вагон' }, { x: 868, y: 361, label: 'Платформа' }]
    this.questPoints.slice(0, 3).forEach((quest, index) => {
      const target = targets[index]
      const color = quest.sphere_id ? 0x5eead4 : 0xfacc15
      const beacon = this.add.circle(target.x, target.y, 25, color, 0.22).setStrokeStyle(2, color).setInteractive({ useHandCursor: true })
      const marker = this.add.circle(target.x, target.y, 8, color, 1)
      const label = this.add.text(target.x - 58, target.y + 34, quest.title.slice(0, 18), { color: '#fff3d5', fontSize: '12px', wordWrap: { width: 120 }, align: 'center' })
      beacon.on('pointerdown', () => this.onQuestSelected?.(quest.id))
      if (!this.reducedMotion()) this.tweens.add({ targets: [beacon, marker], scale: 1.18, alpha: 0.55, duration: 800, yoyo: true, repeat: -1 })
      this.questObjects.push(beacon, marker, label)
    })
  }

  private moveHeroToPlatform(text: string) {
    if (!this.hero) return
    if (this.reducedMotion()) { this.hero.setPosition(708, 350); this.showMessage(text); return }
    this.tweens.add({ targets: this.hero, x: 708, duration: 650, ease: 'Sine.easeInOut', onComplete: () => this.showMessage(text) })
  }
  private highlightPoint(sphereId: string | null) { if (sphereId && this.spheres.some((sphere) => sphere.id === sphereId)) this.showMessage('В этой части вокзала появился новый след.') }
  private showMessage(text: string) { this.message?.setText(text) }
  private reducedMotion() { return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches }
}
