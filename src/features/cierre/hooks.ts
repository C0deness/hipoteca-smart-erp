import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { getIdToken } from '@/lib/auth'

export type KanbanItemInput = {
  id: string
  name: string
  column: string
  mortgageId?: string
  clientId?: string
  clientName?: string
  loanAmount?: number
  closingDate?: string
  status?: string
  isClient?: boolean
  order?: number
}

export function useKanbanItems() {
  return useQuery({
    queryKey: ['kanban-items'],
    queryFn: async () => {
      const token = await getIdToken(true)
      if (!token) throw new Error('No autenticado')
      const res = await api.kanbanItems.list(token)
      return res.items as Array<any>
    },
  })
}

export function useCreateKanbanItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: KanbanItemInput) => {
      const token = await getIdToken(true)
      if (!token) throw new Error('No autenticado')
      return await api.kanbanItems.create(token, input)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['kanban-items'] }),
  })
}

export function useUpdateKanbanItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<KanbanItemInput> }) => {
      const token = await getIdToken(true)
      if (!token) throw new Error('No autenticado')
      return await api.kanbanItems.update(token, id, data)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['kanban-items'] }),
  })
}

export function useMoveKanbanItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, column, order }: { id: string; column: string; order?: number }) => {
      const token = await getIdToken(true)
      if (!token) throw new Error('No autenticado')
      return await api.kanbanItems.move(token, id, column, order)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['kanban-items'] }),
  })
}

export function useDeleteKanbanItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const token = await getIdToken(true)
      if (!token) throw new Error('No autenticado')
      return await api.kanbanItems.remove(token, id)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['kanban-items'] }),
  })
}

export function useSyncKanbanItems() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async () => {
      const token = await getIdToken(true)
      if (!token) throw new Error('No autenticado')
      return await api.kanbanItems.sync(token)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['kanban-items'] }),
  })
}

