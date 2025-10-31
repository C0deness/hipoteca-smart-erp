import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { getIdToken } from '@/lib/auth'

export type ClientInput = {
  name: string
  email?: string
  phone?: string
  notes?: string
}

export function useClients() {
  return useQuery({
    queryKey: ['clients'],
    queryFn: async () => {
      const token = await getIdToken(true)
      if (!token) throw new Error('No autenticado')
      try {
        const res = await api.clients.list(token)
        return (res?.items || res || []) as Array<any>
      } catch (error: any) {
        console.error('Error fetching clients:', error)
        throw error
      }
    },
    retry: 1,
    refetchOnWindowFocus: false,
  })
}

export function useCreateClient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: ClientInput) => {
      const token = await getIdToken(true)
      if (!token) throw new Error('No autenticado')
      try {
        return await api.clients.create(token, input)
      } catch (error: any) {
        console.error('Error creating client:', error)
        const message = error.message || 'Error al crear cliente'
        throw new Error(message)
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['clients'] })
    },
    onError: (error: any) => {
      console.error('Mutation error:', error)
    },
  })
}

export function useUpdateClient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<ClientInput> }) => {
      const token = await getIdToken(true)
      if (!token) throw new Error('No autenticado')
      return await api.clients.update(token, id, data)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['clients'] }),
  })
}

export function useDeleteClient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const token = await getIdToken(true)
      if (!token) throw new Error('No autenticado')
      return await api.clients.remove(token, id)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['clients'] }),
  })
}


