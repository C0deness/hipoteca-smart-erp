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

// Tipos para leads
interface Lead {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  company?: string
  position?: string
  source: string
  status: 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'PROPOSAL' | 'NEGOTIATION' | 'CLOSED_WON' | 'CLOSED_LOST'
  priority: 'LOW' | 'MEDIUM' | 'HIGH'
  score: number
  lastContact: Date
  nextFollowUp: Date
  notes?: string
  createdAt: Date
  updatedAt: Date
}

// Datos de ejemplo para leads
const mockLeads: Lead[] = [
  {
    id: '1',
    firstName: 'Ana',
    lastName: 'Martín',
    email: 'ana.martin@empresa.com',
    phone: '+34 612 345 678',
    company: 'Tech Solutions S.L.',
    position: 'Directora Financiera',
    source: 'Website',
    status: 'QUALIFIED',
    priority: 'HIGH',
    score: 85,
    lastContact: new Date('2024-01-20'),
    nextFollowUp: new Date('2024-01-25'),
    notes: 'Interesada en refinanciación de oficina principal',
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-20'),
  },
  {
    id: '2',
    firstName: 'Roberto',
    lastName: 'García',
    email: 'roberto.garcia@email.com',
    phone: '+34 623 456 789',
    company: 'Construcciones del Norte',
    position: 'CEO',
    source: 'Referral',
    status: 'PROPOSAL',
    priority: 'MEDIUM',
    score: 72,
    lastContact: new Date('2024-01-18'),
    nextFollowUp: new Date('2024-01-22'),
    notes: 'Necesita financiación para nuevo proyecto',
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-18'),
  },
  {
    id: '3',
    firstName: 'Laura',
    lastName: 'Rodríguez',
    email: 'laura.rodriguez@startup.com',
    phone: '+34 634 567 890',
    company: 'InnovateTech',
    position: 'CTO',
    source: 'LinkedIn',
    status: 'CONTACTED',
    priority: 'LOW',
    score: 45,
    lastContact: new Date('2024-01-19'),
    nextFollowUp: new Date('2024-01-26'),
    notes: 'Primera conversación, muy interesada',
    createdAt: new Date('2024-01-12'),
    updatedAt: new Date('2024-01-19'),
  },
  {
    id: '4',
    firstName: 'Miguel',
    lastName: 'López',
    email: 'miguel.lopez@consulting.com',
    phone: '+34 645 678 901',
    company: 'Consultoría López & Asociados',
    position: 'Socio Director',
    source: 'Evento',
    status: 'NEGOTIATION',
    priority: 'HIGH',
    score: 90,
    lastContact: new Date('2024-01-21'),
    nextFollowUp: new Date('2024-01-23'),
    notes: 'En negociación final, muy probable cierre',
    createdAt: new Date('2024-01-08'),
    updatedAt: new Date('2024-01-21'),
  },
  {
    id: '5',
    firstName: 'Carmen',
    lastName: 'Sánchez',
    email: 'carmen.sanchez@retail.com',
    phone: '+34 656 789 012',
    company: 'Retail Plus',
    position: 'Directora Comercial',
    source: 'Cold Call',
    status: 'NEW',
    priority: 'MEDIUM',
    score: 38,
    lastContact: new Date('2024-01-22'),
    nextFollowUp: new Date('2024-01-28'),
    notes: 'Nuevo lead, necesita más información',
    createdAt: new Date('2024-01-22'),
    updatedAt: new Date('2024-01-22'),
  },
]

export function LeadsSection() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL')
  const [sourceFilter, setSourceFilter] = useState<string>('ALL')
  const [selectedLeads, setSelectedLeads] = useState<string[]>([])
  const [isBulkActionOpen, setIsBulkActionOpen] = useState(false)
  const [isNewLeadDialogOpen, setIsNewLeadDialogOpen] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { isLoading, withLoading } = useLoading()

  // Filtrar leads
  const filteredLeads = mockLeads.filter(lead => {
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
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Phone className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Mail className="h-4 w-4" />
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                          <DropdownMenuItem>
                            <UserPlus className="h-4 w-4 mr-2" />
                            Convertir a Cliente
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Star className="h-4 w-4 mr-2" />
                            Marcar como Favorito
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem>
                            <Settings className="h-4 w-4 mr-2" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600">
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

      {/* Dialog Nuevo Lead - Placeholder */}
      <Dialog open={isNewLeadDialogOpen} onOpenChange={setIsNewLeadDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Nuevo Lead</DialogTitle>
            <DialogDescription>
              Completa la información para registrar un nuevo lead
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">
              Funcionalidad de creación de leads en desarrollo. Por ahora puedes usar el botón Importar para cargar leads desde un archivo CSV.
            </p>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsNewLeadDialogOpen(false)}>
              Cerrar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
