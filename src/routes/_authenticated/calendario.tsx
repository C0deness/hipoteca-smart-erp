import { createFileRoute } from '@tanstack/react-router'
import Calendario from '@/features/calendario'

export const Route = createFileRoute('/_authenticated/calendario')({
  component: Calendario,
})
