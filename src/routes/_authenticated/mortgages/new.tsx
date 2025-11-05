import { createFileRoute } from '@tanstack/react-router'
import { Mortgages } from '@/features/mortgages'

export const Route = createFileRoute('/_authenticated/mortgages/new')({
  component: Mortgages,
})
