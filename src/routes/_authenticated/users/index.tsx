import { createFileRoute } from '@tanstack/react-router'
import { UsersManagement } from '@/features/users'

export const Route = createFileRoute('/_authenticated/users/')({
  component: UsersManagement,
})
