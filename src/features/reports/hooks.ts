import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { getIdToken } from '@/lib/auth'

export function useReports(params?: { startDate?: number; endDate?: number; type?: string }) {
  return useQuery({
    queryKey: ['reports', params],
    queryFn: async () => {
      const token = await getIdToken(true)
      if (!token) throw new Error('No autenticado')
      return await api.reports.get(token, params)
    },
  })
}

