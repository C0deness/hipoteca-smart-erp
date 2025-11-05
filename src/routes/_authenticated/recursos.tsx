import { createFileRoute } from '@tanstack/react-router'
import { RecursosPage } from '@/features/recursos'

export const Route = createFileRoute('/_authenticated/recursos')({
  component: RecursosPage,
})
