import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { getIdToken } from '@/lib/auth'

export type NotificationInput = {
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR'
  title: string
  message: string
  userId?: string
}

export function useNotifications() {
  return useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const token = await getIdToken(true)
      if (!token) throw new Error('No autenticado')
      const res = await api.notifications.list(token)
      return res.items as Array<any>
    },
  })
}

export function useMarkNotificationRead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const token = await getIdToken(true)
      if (!token) throw new Error('No autenticado')
      return await api.notifications.markRead(token, id)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  })
}

