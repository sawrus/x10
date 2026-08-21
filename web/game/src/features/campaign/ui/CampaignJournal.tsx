import type { CampaignState } from '../../../entities/profile'
import { markCampaignArtifactViewed } from '../../../shared/api'
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../shared/ui'
import { artifactLabel, campaignNextGoal, chapterContent } from '../model/content'

export function CampaignJournal({ campaign, profileId, onViewed }: { campaign: CampaignState; profileId: string; onViewed: () => Promise<unknown> }) {
  const current = chapterContent[campaign.current_chapter]
  const unread = campaign.artifacts.filter((artifact) => !artifact.viewed_at)
  return <Card className="border-amber-200/20 bg-slate-950/80">
    <CardHeader><p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-200">дневник экспедиции</p><CardTitle>{current.title}</CardTitle><CardDescription>{current.journal}</CardDescription></CardHeader>
    <CardContent className="space-y-3"><p className="rounded-2xl bg-emerald-950/50 p-3 text-sm text-emerald-100">{campaignNextGoal(campaign)}</p><ul aria-label="Найденные артефакты" className="grid gap-2 sm:grid-cols-3">{campaign.artifacts.map((artifact) => <li className="rounded-xl border border-amber-100/15 bg-amber-100/5 p-3" key={artifact.code}><span aria-hidden="true">{artifact.code === 'campfire' ? '🔥' : artifact.code === 'ruins' ? '🏛️' : '🔆'}</span><p className="mt-1 text-sm font-semibold">{artifactLabel(artifact)}</p></li>)}</ul>{unread.length > 0 && <Button onClick={async () => { await Promise.all(unread.map((artifact) => markCampaignArtifactViewed(profileId, artifact.code, { actorId: profileId }))); await onViewed() }} variant="secondary">Прочитать новые находки</Button>}</CardContent>
  </Card>
}
