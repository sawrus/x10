import { useEffect, useRef } from 'react'
import Phaser from 'phaser'
import { gameEventBus } from '../../shared/lib/game-event-bus'
import { LifeMapScene } from './scenes/LifeMapScene'
export function GameMap({ profileId }: { profileId: string }) { const host = useRef<HTMLDivElement>(null); const game = useRef<Phaser.Game | null>(null); useEffect(() => { if (!host.current || game.current) return; game.current = new Phaser.Game({ type: Phaser.AUTO, parent: host.current, width: 420, height: 430, scene: [new LifeMapScene(gameEventBus)], backgroundColor: '#0f172a', physics: { default: 'arcade' } }); return () => { game.current?.destroy(true); game.current = null } }, []); return <section aria-label="Карта жизни"><p className="sr-only">Игровая карта реагирует на выполнение квестов.</p><div data-profile-id={profileId} ref={host} /></section> }
