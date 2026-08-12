import Phaser from 'phaser'
import type { TypedGameEventBus } from '../../../shared/lib/game-event-bus'

export class LifeMapScene extends Phaser.Scene {
  private readonly bus: TypedGameEventBus
  private zones = new Map<string, Phaser.GameObjects.Arc>()
  constructor(bus: TypedGameEventBus) { super('life-map'); this.bus = bus }
  create() {
    this.cameras.main.setBackgroundColor('#0f172a')
    this.add.text(24, 20, 'Карта жизни', { color: '#a5f3fc', fontSize: '24px' })
    this.add.rectangle(240, 150, 18, 28, 0xf8fafc).setStrokeStyle(2, 0x22d3ee)
    ;['health', 'work', 'family', 'neutral'].forEach((zone, index) => { const arc = this.add.circle(90 + index * 105, 290, 38, 0x1e293b, 0.9).setStrokeStyle(2, 0x334155); this.add.text(65 + index * 105, 285, zone, { color: '#cbd5e1', fontSize: '12px' }); this.zones.set(zone, arc) })
    const offs = [this.bus.on('quest:completed', ({ questId }) => this.flash('neutral', `Квест ${questId} завершён`)), this.bus.on('balance:changed', ({ delta }) => this.flash('neutral', `${delta >= 0 ? '+' : ''}${delta} баланса`)), this.bus.on('level:up', ({ nextLevel }) => this.flash('neutral', `Уровень ${nextLevel}`)), this.bus.on('sphere:highlight', ({ sphereId }) => this.flash(sphereId))]
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => offs.forEach((off) => off()))
  }
  private flash(id: string, text?: string) { const zone = this.zones.get(id) ?? this.zones.get('neutral'); if (!zone) return; this.tweens.add({ targets: zone, duration: 180, fillColor: 0x22d3ee, yoyo: true, repeat: 2 }); if (text) { const message = this.add.text(20, 390, text, { color: '#fef08a', fontSize: '15px' }); this.tweens.add({ targets: message, alpha: 0, delay: 700, duration: 400, onComplete: () => message.destroy() }) } }
}
