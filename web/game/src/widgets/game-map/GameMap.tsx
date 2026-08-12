import { useEffect, useRef, useState } from 'react'
import Phaser from 'phaser'
import type { ProfileDashboard } from '../../entities/profile'
import type { Sphere } from '../../entities/sphere'
import { gameEventBus } from '../../shared/lib/game-event-bus'
import { LifeMapScene } from './scenes/LifeMapScene'

export function GameMap({ dashboard, profileId, spheres }: { dashboard: ProfileDashboard; profileId: string; spheres: readonly Sphere[] }) {
  const host = useRef<HTMLDivElement>(null); const game = useRef<Phaser.Game | null>(null); const scene = useRef<LifeMapScene | null>(null); const initialSpheres = useRef(spheres); const [announcement, setAnnouncement] = useState('Карта готова')
  useEffect(() => { if (!host.current || game.current) return; scene.current = new LifeMapScene(gameEventBus); scene.current.setSpheres(initialSpheres.current); game.current = new Phaser.Game({ type: Phaser.AUTO, parent: host.current, width: 420, height: 450, scene: [scene.current], backgroundColor: '#0f172a', physics: { default: 'arcade' } }); return () => { scene.current?.dispose(); game.current?.destroy(true); game.current = null; scene.current = null } }, [])
  useEffect(() => { scene.current?.setSpheres(spheres) }, [spheres])
  useEffect(() => { const offs = [gameEventBus.on('quest:completed', () => setAnnouncement('Квест выполнен')), gameEventBus.on('balance:changed', ({ delta }) => setAnnouncement(`Баланс изменён на ${delta}`)), gameEventBus.on('level:up', ({ nextLevelCode }) => setAnnouncement(`Открыт уровень ${nextLevelCode}`)), gameEventBus.on('day:finalized', ({ date }) => setAnnouncement(`День ${date} завершён`)), gameEventBus.on('sphere:highlight', ({ sphereId }) => setAnnouncement(sphereId ? 'Сфера подсвечена' : 'Подсвечена нейтральная зона'))]; return () => offs.forEach((off) => off()) }, [])
  const currentLevel = dashboard.levels.find((level) => level.id === dashboard.current.current_level_id)
  return <section aria-label="Карта жизни"><p className="sr-only">Баланс {dashboard.current.balance_score}. Текущий уровень {currentLevel?.code ?? 'не определён'}.</p><p aria-atomic="true" aria-live="polite" className="sr-only" role="status">{announcement}</p><div data-balance={dashboard.current.balance_score} data-level-code={currentLevel?.code ?? ''} data-profile-id={profileId} ref={host} /></section>
}
