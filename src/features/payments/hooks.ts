import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { getIdToken } from '@/lib/auth'

export type PaymentInput = {
  mortgageId: string
  amount: number
  paymentDate: number
  status?: 'PENDING' | 'PAID' | 'OVERDUE' | 'CANCELLED'
  notes?: string
}

export function usePayments() {
  return useQuery({
    queryKey: ['payments'],
    queryFn: async () => {
      const token = await getIdToken(true)
      if (!token) throw new Error('No autenticado')
      const res = await api.payments.list(token)
      return res.items as Array<any>
    },
  })
}

export function useCreatePayment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: PaymentInput) => {
      const token = await getIdToken(true)
      if (!token) throw new Error('No autenticado')
      return await api.payments.create(token, input)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['payments'] }),
  })
}

export function useUpdatePayment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<PaymentInput> }) => {
      const token = await getIdToken(true)
      if (!token) throw new Error('No autenticado')
      return await api.payments.update(token, id, data)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['payments'] }),
  })
}

export function useDeletePayment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const token = await getIdToken(true)
      if (!token) throw new Error('No autenticado')
      return await api.payments.remove(token, id)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['payments'] }),
  })
}

