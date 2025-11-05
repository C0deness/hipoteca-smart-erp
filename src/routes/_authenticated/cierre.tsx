import { createFileRoute } from '@tanstack/react-router'
import Cierre from '@/features/cierre'

export const Route = createFileRoute('/_authenticated/cierre')({
  component: Cierre,
})

