import { createFileRoute } from '@tanstack/react-router'
import { Simulators } from '@/features/simulators'

export const Route = createFileRoute('/_authenticated/simulators/')({
  component: Simulators,
})