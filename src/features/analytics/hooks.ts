import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { getIdToken } from '@/lib/auth'

export function useAnalyticsStats() {
  return useQuery({
    queryKey: ['analytics', 'stats'],
    queryFn: async () => {
      const token = await getIdToken(true)
      if (!token) throw new Error('No autenticado')
      return await api.analytics.stats(token)
    },
  })
}

