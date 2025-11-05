import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { getIdToken } from '@/lib/auth'

export function useUsers() {
  return useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const token = await getIdToken(true)
      if (!token) throw new Error('No autenticado')
      const res = await api.users.list(token)
      return res.items as Array<any>
    },
  })
}

