import Phaser from 'phaser'
import type { Sphere } from '../../../entities/sphere'
import type { TypedGameEventBus } from '../../../shared/lib/game-event-bus'

export class LifeMapScene extends Phaser.Scene {
  private readonly bus: TypedGameEventBus
  private busSubscriptions: Array<() => void> = []
  private spheres: readonly Sphere[] = []
  private zones = new Map<string, { label: Phaser.GameObjects.Text; zone: Phaser.GameObjects.Arc }>()

  constructor(bus: TypedGameEventBus) { super('life-map'); this.bus = bus }
  setSpheres(spheres: readonly Sphere[]) { this.spheres = spheres; if (this.sys?.isActive()) this.renderZones() }
  create() {
    this.cameras.main.setBackgroundColor('#0f172a')
    this.add.text(24, 20, 'Карта жизни', { color: '#a5f3fc', fontSize: '24px' })
    this.add.rectangle(210, 145, 18, 28, 0xf8fafc).setStrokeStyle(2, 0x22d3ee)
    this.renderZones()
    this.dispose()
    this.busSubscriptions = [
      this.bus.on('quest:completed', ({ questId }) => this.flash('neutral', `Квест ${questId} завершён`)),
      this.bus.on('balance:changed', ({ delta }) => this.flash('neutral', `${delta >= 0 ? '+' : ''}${delta} баланса`)),
      this.bus.on('level:up', ({ nextLevelCode }) => this.flash('neutral', `Уровень ${nextLevelCode}`)),
      this.bus.on('day:finalized', ({ date }) => this.flash('neutral', `День ${date} сохранён`)),
      this.bus.on('sphere:highlight', ({ sphereId }) => this.flash(sphereId ?? 'neutral')),
    ]
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.dispose())
    this.events.once(Phaser.Scenes.Events.DESTROY, () => this.dispose())
  }
  dispose() {
    this.busSubscriptions.splice(0).forEach((unsubscribe) => unsubscribe())
  }
  private renderZones() {
    this.zones.forEach(({ label, zone }) => { label.destroy(); zone.destroy() }); this.zones.clear()
    const entries = [...this.spheres.map((sphere) => ({ id: sphere.id, name: sphere.name })), { id: 'neutral', name: 'Нейтральная' }]
    const columns = Math.min(4, Math.max(1, entries.length))
    const rows = Math.ceil(entries.length / columns)
    const horizontalGap = 380 / columns
    const verticalGap = Math.min(64, 190 / Math.max(1, rows))
    entries.forEach((entry, index) => { const column = index % columns; const row = Math.floor(index / columns); const x = 20 + horizontalGap / 2 + column * horizontalGap; const y = 220 + verticalGap / 2 + row * verticalGap; const radius = Math.min(25, horizontalGap * 0.28, verticalGap * 0.35); const zone = this.add.circle(x, y, radius, 0x1e293b, 0.9).setStrokeStyle(2, 0x334155); const label = this.add.text(x - radius, y - 5, entry.name.slice(0, 10), { color: '#cbd5e1', fontSize: '9px' }); this.zones.set(entry.id, { label, zone }) })
  }
  private flash(id: string, text?: string) {
    const add = this.add
    const tweens = this.tweens
    const target = this.zones.get(id) ?? this.zones.get('neutral')
    if (!this.sys?.isActive() || !add || !tweens || !target) return
    tweens.add({ targets: target.zone, duration: 180, fillColor: 0x22d3ee, yoyo: true, repeat: 2 })
    if (text) {
      const message = add.text(20, 390, text, { color: '#fef08a', fontSize: '15px' })
      tweens.add({ targets: message, alpha: 0, delay: 700, duration: 400, onComplete: () => message.destroy() })
    }
  }
}
