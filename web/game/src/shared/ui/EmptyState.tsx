import type { ReactNode } from 'react'

import { Badge } from './Badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './Card'

export type EmptyStateProps = {
  action?: ReactNode
  description: string
  eyebrow: string
  title: string
}

export function EmptyState({ action, description, eyebrow, title }: EmptyStateProps) {
  return (
    <Card className="border-cyan-300/20 bg-white/10 shadow-2xl shadow-cyan-950/20">
      <CardHeader>
        <Badge>{eyebrow}</Badge>
        <CardTitle className="mt-2 text-2xl">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      {action ? <CardContent>{action}</CardContent> : null}
    </Card>
  )
}
