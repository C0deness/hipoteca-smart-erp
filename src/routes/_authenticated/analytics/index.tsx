import { createFileRoute } from '@tanstack/react-router'
import { Comisiones } from '@/features/comisiones'

export const Route = createFileRoute('/_authenticated/analytics/')({
  component: Comisiones,
})
