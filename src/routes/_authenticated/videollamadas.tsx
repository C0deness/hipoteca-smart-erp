import { createFileRoute } from '@tanstack/react-router'
import { Videollamadas } from '@/features/videollamadas'

export const Route = createFileRoute('/_authenticated/videollamadas')({
  component: Videollamadas,
})