import { useState } from 'react'
import { Loading } from '@/components/ui/loading'
import { useLoading } from '@/hooks/use-loading'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Table as TableComponent,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { 
  Users, 
  Plus, 
  Search as SearchIcon, 
  Filter,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  Phone,
  Mail,
  MapPin,
  Calendar,
  UserPlus,
  CheckCircle,
  Clock,
  AlertCircle,
  Star,
  StarOff,
  Download,
  Upload,
  Settings
} from 'lucide-react'
import { exportData, importData } from '@/lib/export-utils'
import { useRef } from 'react'
import { toast } from 'sonner'
import { useLeads, useCreateLead, useUpdateLead, useDeleteLead } from '@/features/leads/hooks'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Textarea } from '@/components/ui/textarea'

// Tipos para leads
interface Lead {
  id: string
  firstName?: string
  lastName?: string
  name?: string
  email: string
  phone: string
  company?: string
  position?: string
  source: string
  status: 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'PROPOSAL' | 'NEGOTIATION' | 'CLOSED_WON' | 'CLOSED_LOST'
  priority?: 'LOW' | 'MEDIUM' | 'HIGH'
  score?: number
  lastContact?: Date | string
  nextFollowUp?: Date | string
  notes?: string
  createdAt: Date | string
  updatedAt: Date | string
}

// Schema de validación para el formulario de lead
const leadFormSchema = z.object({
  firstName: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  lastName: z.string().min(2, 'El apellido debe tener al menos 2 caracteres'),
  email: z.string().email('Email inválido').optional().or(z.literal('')),
  phone: z.string().min(9, 'El teléfono debe tener al menos 9 dígitos').optional().or(z.literal('')),
  company: z.string().optional(),
  position: z.string().optional(),
  source: z.enum(['WEBSITE', 'REFERRAL', 'LINKEDIN', 'EVENT', 'COLD_CALL', 'OTHER']),
  status: z.enum(['NEW', 'CONTACTED', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'CLOSED_WON', 'CLOSED_LOST']),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']),
  score: z.number().min(0).max(100).optional(),
  notes: z.string().optional(),
})

type LeadFormValues = z.infer<typeof leadFormSchema>

// Componente del formulario de nuevo lead
function NewLeadForm({ onSuccess, onCancel }: { onSuccess: () => void; onCancel: () => void }) {
  const [isLoading, setIsLoading] = useState(false)
  const createLead = useCreateLead()

  const form = useForm<LeadFormValues>({
    resolver: zodResolver(leadFormSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      company: '',
      position: '',
      source: 'OTHER',
    status: 'NEW',
    priority: 'MEDIUM',
      score: 0,
      notes: '',
    },
  })

  const onSubmit = async (values: LeadFormValues) => {
    setIsLoading(true)
    try {
      const payload = {
        name: `${values.firstName} ${values.lastName}`.trim(),
        email: values.email || undefined,
        phone: values.phone || undefined,
        company: values.company || undefined,
        position: values.position || undefined,
        source: values.source || 'OTHER',
        status: values.status || 'NEW',
        priority: values.priority || 'MEDIUM',
        score: values.score || 0,
        notes: values.notes || undefined,
        estimatedValue: values.score || undefined,
      }
      await createLead.mutateAsync(payload)
      form.reset()
      onSuccess()
    } catch (error: any) {
      console.error('Error al crear lead:', error)
      const errorMessage = error?.message || 'Error al crear el lead. Por favor, inténtalo de nuevo.'
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="firstName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nombre *</FormLabel>
                <FormControl>
                  <Input placeholder="Juan" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="lastName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Apellido *</FormLabel>
                <FormControl>
                  <Input placeholder="Pérez" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input type="email" placeholder="juan.perez@email.com" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Teléfono</FormLabel>
                <FormControl>
                  <Input placeholder="+34 612 345 678" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="company"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Empresa</FormLabel>
                <FormControl>
                  <Input placeholder="Nombre de la empresa" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="position"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Cargo</FormLabel>
                <FormControl>
                  <Input placeholder="CEO, Director, etc." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <FormField
            control={form.control}
            name="source"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Origen *</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona origen" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="WEBSITE">Website</SelectItem>
                    <SelectItem value="REFERRAL">Referido</SelectItem>
                    <SelectItem value="LINKEDIN">LinkedIn</SelectItem>
                    <SelectItem value="EVENT">Evento</SelectItem>
                    <SelectItem value="COLD_CALL">Llamada Fría</SelectItem>
                    <SelectItem value="OTHER">Otro</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Estado *</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona estado" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="NEW">Nuevo</SelectItem>
                    <SelectItem value="CONTACTED">Contactado</SelectItem>
                    <SelectItem value="QUALIFIED">Calificado</SelectItem>
                    <SelectItem value="PROPOSAL">Propuesta</SelectItem>
                    <SelectItem value="NEGOTIATION">Negociación</SelectItem>
                    <SelectItem value="CLOSED_WON">Cerrado - Ganado</SelectItem>
                    <SelectItem value="CLOSED_LOST">Cerrado - Perdido</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="priority"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Prioridad *</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona prioridad" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="LOW">Baja</SelectItem>
                    <SelectItem value="MEDIUM">Media</SelectItem>
                    <SelectItem value="HIGH">Alta</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="score"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Score (0-100)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  placeholder="0"
                  {...field}
                  onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notas</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Información adicional sobre el lead..."
                  className="resize-none"
                  rows={4}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-2 pt-4">
          <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
            Cancelar
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Creando...' : 'Crear Lead'}
          </Button>
        </div>
      </form>
    </Form>
  )
}

// Componente del formulario de edición de lead
function EditLeadForm({ lead, onSuccess, onCancel }: { lead: Lead; onSuccess: () => void; onCancel: () => void }) {
  const [isLoading, setIsLoading] = useState(false)
  const updateLead = useUpdateLead()

  const form = useForm<LeadFormValues>({
    resolver: zodResolver(leadFormSchema),
    defaultValues: {
      firstName: lead.firstName || '',
      lastName: lead.lastName || '',
      email: lead.email || '',
      phone: lead.phone || '',
      company: lead.company || '',
      position: lead.position || '',
      source: (lead.source || 'OTHER') as any,
      status: (lead.status || 'NEW') as any,
      priority: (lead.priority || 'MEDIUM') as any,
      score: lead.score || 0,
      notes: lead.notes || '',
    },
  })

  const onSubmit = async (values: LeadFormValues) => {
    setIsLoading(true)
    try {
      const payload = {
        name: `${values.firstName} ${values.lastName}`.trim(),
        email: values.email || undefined,
        phone: values.phone || undefined,
        company: values.company || undefined,
        position: values.position || undefined,
        source: values.source || 'OTHER',
        status: values.status || 'NEW',
        priority: values.priority || 'MEDIUM',
        score: values.score || 0,
        notes: values.notes || undefined,
        estimatedValue: values.score || undefined,
      }
      await updateLead.mutateAsync({ id: lead.id, data: payload })
      form.reset()
      onSuccess()
    } catch (error: any) {
      console.error('Error al actualizar lead:', error)
      const errorMessage = error?.message || 'Error al actualizar el lead. Por favor, inténtalo de nuevo.'
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="firstName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nombre *</FormLabel>
                <FormControl>
                  <Input placeholder="Juan" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="lastName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Apellido *</FormLabel>
                <FormControl>
                  <Input placeholder="Pérez" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input type="email" placeholder="juan.perez@email.com" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Teléfono</FormLabel>
                <FormControl>
                  <Input placeholder="+34 612 345 678" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="company"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Empresa</FormLabel>
                <FormControl>
                  <Input placeholder="Nombre de la empresa" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="position"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Cargo</FormLabel>
                <FormControl>
                  <Input placeholder="CEO, Director, etc." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <FormField
            control={form.control}
            name="source"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Origen *</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona origen" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="WEBSITE">Website</SelectItem>
                    <SelectItem value="REFERRAL">Referido</SelectItem>
                    <SelectItem value="LINKEDIN">LinkedIn</SelectItem>
                    <SelectItem value="EVENT">Evento</SelectItem>
                    <SelectItem value="COLD_CALL">Llamada Fría</SelectItem>
                    <SelectItem value="OTHER">Otro</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Estado *</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona estado" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="NEW">Nuevo</SelectItem>
                    <SelectItem value="CONTACTED">Contactado</SelectItem>
                    <SelectItem value="QUALIFIED">Calificado</SelectItem>
                    <SelectItem value="PROPOSAL">Propuesta</SelectItem>
                    <SelectItem value="NEGOTIATION">Negociación</SelectItem>
                    <SelectItem value="CLOSED_WON">Cerrado - Ganado</SelectItem>
                    <SelectItem value="CLOSED_LOST">Cerrado - Perdido</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="priority"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Prioridad *</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona prioridad" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="LOW">Baja</SelectItem>
                    <SelectItem value="MEDIUM">Media</SelectItem>
                    <SelectItem value="HIGH">Alta</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="score"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Score (0-100)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  placeholder="0"
                  {...field}
                  onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notas</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Información adicional sobre el lead..."
                  className="resize-none"
                  rows={4}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-2 pt-4">
          <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
            Cancelar
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Actualizando...' : 'Actualizar Lead'}
          </Button>
        </div>
      </form>
    </Form>
  )
}

export function LeadsSection() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL')
  const [sourceFilter, setSourceFilter] = useState<string>('ALL')
  const [selectedLeads, setSelectedLeads] = useState<string[]>([])
  const [isBulkActionOpen, setIsBulkActionOpen] = useState(false)
  const [isNewLeadDialogOpen, setIsNewLeadDialogOpen] = useState(false)
  const [isViewLeadDialogOpen, setIsViewLeadDialogOpen] = useState(false)
  const [isEditLeadDialogOpen, setIsEditLeadDialogOpen] = useState(false)
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { isLoading, withLoading } = useLoading()

  // Obtener leads de la API
  const { data: leadsData = [], isLoading: loadingLeads } = useLeads()
  const createLead = useCreateLead()
  const updateLead = useUpdateLead()
  const deleteLead = useDeleteLead()

  // Mapear datos de la API al formato esperado
  const allLeads: Lead[] = leadsData.map((lead: any) => {
    const nameParts = (lead.name || '').split(' ')
    return {
      id: lead.id,
      firstName: nameParts[0] || '',
      lastName: nameParts.slice(1).join(' ') || '',
      name: lead.name,
      email: lead.email || '',
      phone: lead.phone || '',
      company: lead.company,
      position: lead.position,
      source: lead.source || 'OTHER',
      status: (lead.status || 'NEW') as Lead['status'],
      priority: (lead.priority || 'MEDIUM') as Lead['priority'],
      score: lead.score || 0,
      lastContact: lead.lastContact ? new Date(lead.lastContact) : new Date(),
      nextFollowUp: lead.nextFollowUp ? new Date(lead.nextFollowUp) : new Date(),
      notes: lead.notes,
      createdAt: lead.createdAt ? new Date(lead.createdAt) : new Date(),
      updatedAt: lead.updatedAt ? new Date(lead.updatedAt) : new Date(),
    }
  })

  // Filtrar leads
  const filteredLeads = allLeads.filter(lead => {
    const matchesSearch = 
      lead.firstName.toLowerCase().includes(search.toLowerCase()) ||
      lead.lastName.toLowerCase().includes(search.toLowerCase()) ||
      lead.email.toLowerCase().includes(search.toLowerCase()) ||
      lead.company?.toLowerCase().includes(search.toLowerCase()) ||
      lead.phone.includes(search)
    
    const matchesStatus = statusFilter === 'ALL' || lead.status === statusFilter
    const matchesPriority = priorityFilter === 'ALL' || lead.priority === priorityFilter
    const matchesSource = sourceFilter === 'ALL' || lead.source === sourceFilter
    
    return matchesSearch && matchesStatus && matchesPriority && matchesSource
  })

  // Funciones de utilidad
  const getStatusBadge = (status: Lead['status']) => {
    const statusConfig = {
      NEW: { label: 'Nuevo', variant: 'secondary' as const, color: 'bg-blue-100 text-blue-800' },
      CONTACTED: { label: 'Contactado', variant: 'default' as const, color: 'bg-yellow-100 text-yellow-800' },
      QUALIFIED: { label: 'Calificado', variant: 'default' as const, color: 'bg-green-100 text-green-800' },
      PROPOSAL: { label: 'Propuesta', variant: 'default' as const, color: 'bg-purple-100 text-purple-800' },
      NEGOTIATION: { label: 'Negociación', variant: 'default' as const, color: 'bg-orange-100 text-orange-800' },
      CLOSED_WON: { label: 'Ganado', variant: 'default' as const, color: 'bg-green-100 text-green-800' },
      CLOSED_LOST: { label: 'Perdido', variant: 'destructive' as const, color: 'bg-red-100 text-red-800' },
    }
    
    const config = statusConfig[status]
    return <Badge variant={config.variant} className={config.color}>{config.label}</Badge>
  }

  const getPriorityBadge = (priority: Lead['priority']) => {
    const priorityConfig = {
      LOW: { label: 'Baja', variant: 'outline' as const, color: 'bg-gray-100 text-gray-800' },
      MEDIUM: { label: 'Media', variant: 'secondary' as const, color: 'bg-yellow-100 text-yellow-800' },
      HIGH: { label: 'Alta', variant: 'destructive' as const, color: 'bg-red-100 text-red-800' },
    }
    
    const config = priorityConfig[priority]
    return <Badge variant={config.variant} className={config.color}>{config.label}</Badge>
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  // Manejo de selección
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedLeads(filteredLeads.map(lead => lead.id))
    } else {
      setSelectedLeads([])
    }
  }

  const handleSelectLead = (leadId: string, checked: boolean) => {
    if (checked) {
      setSelectedLeads([...selectedLeads, leadId])
    } else {
      setSelectedLeads(selectedLeads.filter(id => id !== leadId))
    }
  }

  const handleBulkConvert = async () => {
    await withLoading(async () => {
      console.log('Convertir leads a clientes:', selectedLeads)
      // Simular llamada a API
      await new Promise(resolve => setTimeout(resolve, 1500))
      alert(`Convirtiendo ${selectedLeads.length} leads a clientes`)
      setSelectedLeads([])
      setIsBulkActionOpen(false)
    })
  }

  const handleBulkDelete = async () => {
    if (confirm(`¿Estás seguro de que quieres eliminar ${selectedLeads.length} leads?`)) {
      await withLoading(async () => {
        console.log('Eliminar leads:', selectedLeads)
        // Simular llamada a API
        await new Promise(resolve => setTimeout(resolve, 1000))
        alert(`Eliminando ${selectedLeads.length} leads`)
        setSelectedLeads([])
        setIsBulkActionOpen(false)
      })
    }
  }

  const handleExport = () => {
    const ids = selectedLeads.length > 0 ? selectedLeads : undefined
    exportData('leads', 'csv', ids)
  }

  const handleImport = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    
    try {
      await importData('leads', file)
      // Recargar datos si es necesario
      window.location.reload()
    } catch (error) {
      // Error ya manejado en importData
    }
    
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // Handlers para acciones de leads
  const handleViewLead = (lead: Lead) => {
    setSelectedLead(lead)
    setIsViewLeadDialogOpen(true)
  }

  const handleEditLead = (lead: Lead) => {
    setSelectedLead(lead)
    setIsEditLeadDialogOpen(true)
  }

  const handleCallLead = (lead: Lead) => {
    if (lead.phone) {
      window.location.href = `tel:${lead.phone.replace(/\s/g, '')}`
    } else {
      toast.error('No hay número de teléfono disponible para este lead')
    }
  }

  const handleEmailLead = (lead: Lead) => {
    if (lead.email) {
      window.location.href = `mailto:${lead.email}`
    } else {
      toast.error('No hay email disponible para este lead')
    }
  }

  const handleDeleteLeadAction = async (leadId: string) => {
    if (confirm('¿Estás seguro de que quieres eliminar este lead?')) {
      try {
        await deleteLead.mutateAsync(leadId)
        toast.success('Lead eliminado con éxito')
      } catch (error: any) {
        toast.error(error?.message || 'Error al eliminar el lead')
      }
    }
  }

  const handleConvertToClient = async (lead: Lead) => {
    if (confirm(`¿Deseas convertir el lead "${lead.name}" en un cliente?`)) {
      await withLoading(async () => {
        // TODO: Implementar conversión a cliente
        toast.success(`Lead "${lead.name}" convertido a cliente`)
      })
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Gestión de Leads</h2>
          <p className="text-muted-foreground">
            Administra y convierte leads en clientes potenciales
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
          <Button variant="outline" size="sm" onClick={handleImport}>
            <Upload className="h-4 w-4 mr-2" />
            Importar
          </Button>
          <Button size="sm" onClick={() => setIsNewLeadDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Nuevo Lead
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </div>

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtros y Búsqueda
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <Input
                placeholder="Buscar por nombre, email, empresa..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Todos los Estados</SelectItem>
                <SelectItem value="NEW">Nuevo</SelectItem>
                <SelectItem value="CONTACTED">Contactado</SelectItem>
                <SelectItem value="QUALIFIED">Calificado</SelectItem>
                <SelectItem value="PROPOSAL">Propuesta</SelectItem>
                <SelectItem value="NEGOTIATION">Negociación</SelectItem>
                <SelectItem value="CLOSED_WON">Ganado</SelectItem>
                <SelectItem value="CLOSED_LOST">Perdido</SelectItem>
              </SelectContent>
            </Select>
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Prioridad" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Todas las Prioridades</SelectItem>
                <SelectItem value="LOW">Baja</SelectItem>
                <SelectItem value="MEDIUM">Media</SelectItem>
                <SelectItem value="HIGH">Alta</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sourceFilter} onValueChange={setSourceFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Fuente" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Todas las Fuentes</SelectItem>
                <SelectItem value="Website">Website</SelectItem>
                <SelectItem value="Referral">Referencia</SelectItem>
                <SelectItem value="LinkedIn">LinkedIn</SelectItem>
                <SelectItem value="Evento">Evento</SelectItem>
                <SelectItem value="Cold Call">Cold Call</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Acciones en lote */}
      {selectedLeads.length > 0 && (
        <Card className="border-primary">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-primary" />
                <span className="font-medium">
                  {selectedLeads.length} lead{selectedLeads.length > 1 ? 's' : ''} seleccionado{selectedLeads.length > 1 ? 's' : ''}
                </span>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={handleBulkConvert}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <UserPlus className="h-4 w-4 mr-2" />
                  Convertir a Clientes
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleBulkDelete}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Eliminar
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSelectedLeads([])}
                >
                  Cancelar
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabla de leads */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <Loading message="Procesando leads..." size="md" className="h-32" />
          ) : (
          <TableComponent>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox
                    checked={selectedLeads.length === filteredLeads.length && filteredLeads.length > 0}
                    onCheckedChange={handleSelectAll}
                  />
                </TableHead>
                <TableHead>Lead</TableHead>
                <TableHead>Empresa</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Prioridad</TableHead>
                <TableHead className="text-right">Score</TableHead>
                <TableHead>Último Contacto</TableHead>
                <TableHead>Siguiente Seguimiento</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLeads.map((lead) => (
                <TableRow key={lead.id} className="hover:bg-muted/50">
                  <TableCell>
                    <Checkbox
                      checked={selectedLeads.includes(lead.id)}
                      onCheckedChange={(checked) => handleSelectLead(lead.id, checked as boolean)}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${lead.firstName}`} />
                        <AvatarFallback>
                          {lead.firstName.charAt(0)}{lead.lastName.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{lead.firstName} {lead.lastName}</div>
                        <div className="text-sm text-muted-foreground">{lead.email}</div>
                        <div className="text-sm text-muted-foreground">{lead.phone}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{lead.company || '-'}</div>
                      <div className="text-sm text-muted-foreground">{lead.position || '-'}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(lead.status)}
                  </TableCell>
                  <TableCell>
                    {getPriorityBadge(lead.priority)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className={`font-bold ${getScoreColor(lead.score)}`}>
                      {lead.score}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">{lead.lastContact.toLocaleDateString()}</div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">{lead.nextFollowUp.toLocaleDateString()}</div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleViewLead(lead)}
                        title="Ver detalles"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleEditLead(lead)}
                        title="Editar"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleCallLead(lead)}
                        title="Llamar"
                        disabled={!lead.phone}
                      >
                        <Phone className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleEmailLead(lead)}
                        title="Enviar email"
                        disabled={!lead.email}
                      >
                        <Mail className="h-4 w-4" />
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" title="Más opciones">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => handleConvertToClient(lead)}>
                            <UserPlus className="h-4 w-4 mr-2" />
                            Convertir a Cliente
                          </DropdownMenuItem>
                          <DropdownMenuItem disabled>
                            <Star className="h-4 w-4 mr-2" />
                            Marcar como Favorito
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleEditLead(lead)}>
                            <Edit className="h-4 w-4 mr-2" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            className="text-red-600"
                            onClick={() => handleDeleteLeadAction(lead.id)}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Eliminar
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </TableComponent>
          )}
        </CardContent>
      </Card>

      {/* Estado vacío */}
      {filteredLeads.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <CardTitle>No se encontraron leads</CardTitle>
            <CardDescription className="mb-4">
              {search || statusFilter !== 'ALL' || priorityFilter !== 'ALL' || sourceFilter !== 'ALL'
                ? 'Intenta ajustar los filtros de búsqueda'
                : 'Comienza agregando tu primer lead'
              }
            </CardDescription>
            <Button onClick={() => setIsNewLeadDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Agregar Lead
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Dialog Nuevo Lead */}
      <Dialog open={isNewLeadDialogOpen} onOpenChange={setIsNewLeadDialogOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Nuevo Lead</DialogTitle>
            <DialogDescription>
              Completa la información para registrar un nuevo lead
            </DialogDescription>
          </DialogHeader>
          <NewLeadForm
            onSuccess={() => {
              setIsNewLeadDialogOpen(false)
              toast.success('Lead creado con éxito')
            }}
            onCancel={() => setIsNewLeadDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Dialog Ver Lead */}
      <Dialog open={isViewLeadDialogOpen} onOpenChange={setIsViewLeadDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Detalles del Lead</DialogTitle>
            <DialogDescription>
              Información completa del lead
            </DialogDescription>
          </DialogHeader>
          {selectedLead && (
          <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Nombre</label>
                  <p className="text-sm font-medium">{selectedLead.firstName} {selectedLead.lastName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Email</label>
                  <p className="text-sm">{selectedLead.email || '-'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Teléfono</label>
                  <p className="text-sm">{selectedLead.phone || '-'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Empresa</label>
                  <p className="text-sm">{selectedLead.company || '-'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Cargo</label>
                  <p className="text-sm">{selectedLead.position || '-'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Origen</label>
                  <p className="text-sm">{selectedLead.source || '-'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Estado</label>
                  <div className="mt-1">{getStatusBadge(selectedLead.status)}</div>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Prioridad</label>
                  <div className="mt-1">{getPriorityBadge(selectedLead.priority || 'MEDIUM')}</div>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Score</label>
                  <p className={`text-sm font-bold ${getScoreColor(selectedLead.score || 0)}`}>
                    {selectedLead.score || 0}
            </p>
          </div>
              </div>
              {selectedLead.notes && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Notas</label>
                  <p className="text-sm mt-1">{selectedLead.notes}</p>
                </div>
              )}
            </div>
          )}
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setIsViewLeadDialogOpen(false)}>
              Cerrar
            </Button>
            {selectedLead && (
              <Button onClick={() => {
                setIsViewLeadDialogOpen(false)
                handleEditLead(selectedLead)
              }}>
                Editar
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog Editar Lead */}
      <Dialog open={isEditLeadDialogOpen} onOpenChange={setIsEditLeadDialogOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Editar Lead</DialogTitle>
            <DialogDescription>
              Modifica la información del lead
            </DialogDescription>
          </DialogHeader>
          {selectedLead && (
            <EditLeadForm
              lead={selectedLead}
              onSuccess={() => {
                setIsEditLeadDialogOpen(false)
                setSelectedLead(null)
                toast.success('Lead actualizado con éxito')
              }}
              onCancel={() => {
                setIsEditLeadDialogOpen(false)
                setSelectedLead(null)
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
