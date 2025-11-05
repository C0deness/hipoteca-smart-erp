import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { getIdToken } from '@/lib/auth'

export type MortgageInput = {
  clientId: string
  amount: number
  interestRate: number
  termMonths: number
  status?: 'UNDER_REVIEW' | 'APPROVED' | 'SIGNED' | 'CLOSED' | 'PENDING' | 'DENIED'
  notes?: string
  startDate?: number
  endDate?: number
}

export function useMortgages() {
  return useQuery({
    queryKey: ['mortgages'],
    queryFn: async () => {
      const token = await getIdToken(true)
      if (!token) throw new Error('No autenticado')
      const res = await api.mortgages.list(token)
      return res.items as Array<any>
    },
  })
}

export function useCreateMortgage() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: MortgageInput) => {
      const token = await getIdToken(true)
      if (!token) throw new Error('No autenticado')
      return await api.mortgages.create(token, input)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mortgages'] }),
  })
}

export function useUpdateMortgage() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<MortgageInput> }) => {
      const token = await getIdToken(true)
      if (!token) throw new Error('No autenticado')
      return await api.mortgages.update(token, id, data)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mortgages'] }),
  })
}

export function useDeleteMortgage() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const token = await getIdToken(true)
      if (!token) throw new Error('No autenticado')
      return await api.mortgages.remove(token, id)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mortgages'] }),
  })
}


