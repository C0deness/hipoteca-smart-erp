import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { getIdToken } from '@/lib/auth'

export type TeamInput = {
  name: string
  description?: string
  leader?: {
    id?: string
    name?: string
    email?: string
  }
  members?: Array<{
    id?: string
    name?: string
    email?: string
    role?: string
  }>
  department?: string
  status?: string
}

export function useTeams() {
  return useQuery({
    queryKey: ['teams'],
    queryFn: async () => {
      const token = await getIdToken(true)
      if (!token) throw new Error('No autenticado')
      const res = await api.teams.list(token)
      return res.items as Array<any>
    },
  })
}

export function useCreateTeam() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: TeamInput) => {
      const token = await getIdToken(true)
      if (!token) throw new Error('No autenticado')
      return await api.teams.create(token, input)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['teams'] }),
  })
}

export function useUpdateTeam() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<TeamInput> }) => {
      const token = await getIdToken(true)
      if (!token) throw new Error('No autenticado')
      return await api.teams.update(token, id, data)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['teams'] }),
  })
}

export function useDeleteTeam() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const token = await getIdToken(true)
      if (!token) throw new Error('No autenticado')
      return await api.teams.remove(token, id)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['teams'] }),
  })
}

export function useTeam(id: string) {
  return useQuery({
    queryKey: ['teams', id],
    queryFn: async () => {
      const token = await getIdToken(true)
      if (!token) throw new Error('No autenticado')
      return await api.teams.get(token, id)
    },
    enabled: !!id,
  })
}

