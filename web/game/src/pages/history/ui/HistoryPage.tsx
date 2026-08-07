import { Link } from 'react-router-dom'

import { routes } from '../../../shared/config/routes'
import { Button, EmptyState } from '../../../shared/ui'

export function HistoryPage() {
  return (
    <EmptyState
      action={<Link to={routes.quests}><Button>Перейти к квестам</Button></Link>}
      description="Здесь появятся завершённые дни и важные шаги героя. Пока можно выбрать первый квест без спешки."
      eyebrow="история начинается"
      title="В хронике пока тихо"
    />
  )
}
