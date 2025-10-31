import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { getIdToken } from '@/lib/auth'

export type ProfileSettings = {
  username?: string
  email?: string
  bio?: string
  urls?: Array<{ value: string }>
}

export type AccountSettings = {
  name?: string
  dob?: number
  language?: string
}

export type AppearanceSettings = {
  theme?: 'light' | 'dark' | 'system'
  font?: string
}

export type NotificationsSettings = {
  type?: 'all' | 'mentions' | 'none'
  mobile?: boolean
  communication_emails?: boolean
  social_emails?: boolean
  marketing_emails?: boolean
  security_emails?: boolean
}

export type DisplaySettings = {
  items?: string[]
}

export function useSettings() {
  return useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      const token = await getIdToken(true)
      if (!token) throw new Error('No autenticado')
      return await api.settings.getAll(token)
    },
  })
}

export function useSettingsSection(section: 'profile' | 'account' | 'appearance' | 'notifications' | 'display') {
  return useQuery({
    queryKey: ['settings', section],
    queryFn: async () => {
      const token = await getIdToken(true)
      if (!token) throw new Error('No autenticado')
      return await api.settings.get(token, section)
    },
  })
}

export function useUpdateSettings() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ section, data }: { section: 'profile' | 'account' | 'appearance' | 'notifications' | 'display'; data: any }) => {
      const token = await getIdToken(true)
      if (!token) throw new Error('No autenticado')
      return await api.settings.update(token, section, data)
    },
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: ['settings'] })
      qc.invalidateQueries({ queryKey: ['settings', variables.section] })
    },
  })
}

