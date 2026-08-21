import type { CampaignArtifact, CampaignState } from '../../../entities/profile'

export const chapterContent = {
  campfire: { title: 'Лагерь', journal: 'У тропы зажёгся первый огонь. Путь начинается с небольшого шага.', requirement: 'Сделайте первый квест, чтобы оживить маршрут.' },
  ruins: { title: 'Затерянные руины', journal: 'Сквозь мох проступают камни. Ритм героя открыл древнюю дорогу.', requirement: '5 уникальных квестов и 2 закрытых дня.' },
  beacon: { title: 'Маяк', journal: 'С вершины виден весь пройденный лес. Это не финиш, а ясный ориентир.', requirement: '12 уникальных квестов и 5 закрытых дней.' },
} as const

export function artifactLabel(artifact: CampaignArtifact): string {
  return chapterContent[artifact.code].title
}

export function campaignNextGoal(campaign: CampaignState): string {
  if (campaign.current_chapter === 'campfire') return `До руин: ${Math.max(0, 5 - campaign.unique_quest_count)} квестов и ${Math.max(0, 2 - campaign.finalized_day_count)} закрытых дней.`
  if (campaign.current_chapter === 'ruins') return `До маяка: ${Math.max(0, 12 - campaign.unique_quest_count)} квестов и ${Math.max(0, 5 - campaign.finalized_day_count)} закрытых дней.`
  return 'Маяк горит. Маршрут ждёт вашего следующего открытия.'
}
