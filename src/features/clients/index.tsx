import { useMemo, useState } from 'react'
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
import { Spinner } from '@/components/ui/spinner'
import { Loading } from '@/components/ui/loading'
import { useLoading } from '@/hooks/use-loading'
import {
  Table as TableComponent,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { UnifiedHeader } from '@/components/layout/unified-header'
import { Main } from '@/components/layout/main'
import { 
  Users, 
  Plus, 
  Search as SearchIcon, 
  Edit,
  Trash2,
  Eye,
  Phone,
  Mail,
  MapPin,
  Calendar,
  MoreHorizontal,
  CheckSquare,
  Square,
  Download,
  Upload,
  Settings,
  AlertCircle,
} from 'lucide-react'
import { ClientModal } from './components/client-modal'
import { useClients, useCreateClient, useDeleteClient, useUpdateClient } from './hooks'
import { type Client } from '@/types/hipoteca'
import { exportData } from '@/lib/export-utils'

// Los datos reales vendrán de Firestore vía API

export function Clients() {
  const [search, setSearch] = useState('')
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'ACTIVE' | 'PENDING' | 'INACTIVE'>('ALL')
  const [selectedClients, setSelectedClients] = useState<string[]>([])
  const { isLoading, withLoading } = useLoading()
  const { data: items = [], isLoading: loadingList, error, isError } = useClients()
  const createClient = useCreateClient()
  const updateClient = useUpdateClient()
  const deleteClient = useDeleteClient()

  // Filtrar clientes
  const rows = useMemo(() => {
    return items.map((c: any) => ({
      id: c.id,
      clientId: c.clientId || c.id,
      firstName: c.name?.split(' ')[0] || c.name || '',
      lastName: c.name?.split(' ').slice(1).join(' ') || '',
      email: c.email || '',
      phone: c.phone || '',
      address: c.address || '',
      city: c.city || '',
      postalCode: c.postalCode || '',
      country: c.country || 'España',
      status: (c.status as Client['status']) || 'ACTIVE',
      notes: c.notes || '',
      createdAt: new Date(c.createdAt || Date.now()),
      updatedAt: new Date(c.updatedAt || Date.now()),
    })) as Client[]
  }, [items])

  const filteredClients = rows.filter(client => {
    const matchesSearch = 
      client.firstName.toLowerCase().includes(search.toLowerCase()) ||
      client.lastName.toLowerCase().includes(search.toLowerCase()) ||
      client.email.toLowerCase().includes(search.toLowerCase()) ||
      client.clientId.toLowerCase().includes(search.toLowerCase())
    
    const matchesStatus = filterStatus === 'ALL' || client.status === filterStatus
    
    return matchesSearch && matchesStatus
  })


  const getStatusColor = (status: Client['status']) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-800'
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800'
      case 'INACTIVE':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusText = (status: Client['status']) => {
    switch (status) {
      case 'ACTIVE':
        return 'Activo'
      case 'PENDING':
        return 'Pendiente'
      case 'INACTIVE':
        return 'Inactivo'
      default:
        return 'Desconocido'
    }
  }

  const handleViewClient = (client: Client) => {
    setSelectedClient(client)
    setIsModalOpen(true)
  }

  const handleEditClient = (client: Client) => {
    setSelectedClient(client)
    setIsModalOpen(true)
  }

  const handleNewClient = () => {
    setSelectedClient(null)
    setIsModalOpen(true)
  }

  const handleDeleteClient = async (clientId: string) => {
    await withLoading(async () => {
      await deleteClient.mutateAsync(clientId)
    })
  }

  // Funciones para bulk edit
  const handleSelectClient = (clientId: string, isSelected: boolean) => {
    if (isSelected) {
      setSelectedClients(prev => [...prev, clientId])
    } else {
      setSelectedClients(prev => prev.filter(id => id !== clientId))
    }
  }

  const handleSelectAllClients = (isSelected: boolean) => {
    if (isSelected) {
      setSelectedClients(filteredClients.map(client => client.id))
    } else {
      setSelectedClients([])
    }
  }

  const handleBulkStatusUpdate = async (newStatus: Client['status']) => {
    if (selectedClients.length === 0) return
    
    await withLoading(async () => {
      // Ejemplo: marcar status en lote (no implementado en API)
      setSelectedClients([])
    })
  }

  const handleBulkDelete = async () => {
    if (selectedClients.length === 0) return
    
    if (confirm(`¿Estás seguro de que quieres eliminar ${selectedClients.length} clientes?`)) {
      await withLoading(async () => {
        await Promise.all(selectedClients.map((id) => deleteClient.mutateAsync(id)))
        setSelectedClients([])
      })
    }
  }

  const handleBulkExport = () => {
    const ids = selectedClients.length > 0 ? selectedClients : undefined
    exportData('clients', 'csv', ids)
  }


  return (
    <>
      <UnifiedHeader />

      <Main>
        <div className='mb-6 flex items-center justify-between'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>Gestión de Clientes</h1>
            <p className='text-muted-foreground'>
              Administra la información de tus clientes hipotecarios
            </p>
          </div>
          <Button onClick={handleNewClient} className='gap-2'>
            <Plus className='h-4 w-4' />
            Nuevo Cliente
          </Button>
        </div>

        {/* Filtros y búsqueda */}
        <Card className='mb-6'>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <SearchIcon className='h-5 w-5' />
              Búsqueda y Filtros
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='flex flex-col gap-4 sm:flex-row'>
              <div className='flex-1'>
                <Input
                  placeholder='Buscar por nombre, email o ID de cliente...'
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className='w-full'
                />
              </div>
              <div className='flex gap-2'>
                <Button
                  variant={filterStatus === 'ALL' ? 'default' : 'outline'}
                  onClick={() => setFilterStatus('ALL')}
                  size='sm'
                >
                  Todos
                </Button>
                <Button
                  variant={filterStatus === 'ACTIVE' ? 'default' : 'outline'}
                  onClick={() => setFilterStatus('ACTIVE')}
                  size='sm'
                >
                  Activos
                </Button>
                <Button
                  variant={filterStatus === 'PENDING' ? 'default' : 'outline'}
                  onClick={() => setFilterStatus('PENDING')}
                  size='sm'
                >
                  Pendientes
                </Button>
                <Button
                  variant={filterStatus === 'INACTIVE' ? 'default' : 'outline'}
                  onClick={() => setFilterStatus('INACTIVE')}
                  size='sm'
                >
                  Inactivos
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Acciones en lote */}
        {selectedClients.length > 0 && (
          <Card className="bg-muted border-l-4 border-primary">
            <CardContent className="py-3 flex items-center justify-between">
              <p className="text-sm font-medium">
                {selectedClients.length} clientes seleccionados
              </p>
              <div className="flex gap-2">
                <Select onValueChange={(value: Client['status']) => handleBulkStatusUpdate(value)}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Cambiar estado" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ACTIVE">Activo</SelectItem>
                    <SelectItem value="PENDING">Pendiente</SelectItem>
                    <SelectItem value="INACTIVE">Inactivo</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" size="sm" onClick={handleBulkExport}>
                  <Download className="h-4 w-4 mr-2" />
                  Exportar
                </Button>
                <Button variant="destructive" size="sm" onClick={handleBulkDelete}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Eliminar
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Tabla de clientes */}
        <Card>
          <CardContent className='p-0'>
            {isError ? (
              <div className="p-8 text-center">
                <div className="text-red-600 mb-2">
                  <AlertCircle className="h-8 w-8 mx-auto mb-2" />
                  <p className="font-semibold">Error al cargar clientes</p>
                </div>
                <p className="text-sm text-muted-foreground">
                  {error instanceof Error ? error.message : 'Ocurrió un error desconocido'}
                </p>
                <Button 
                  variant="outline" 
                  className="mt-4"
                  onClick={() => window.location.reload()}
                >
                  Recargar página
                </Button>
              </div>
            ) : isLoading || loadingList ? (
              <Loading message="Cargando clientes..." size="md" className="h-32" />
            ) : (
            <TableComponent>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">
                    <Checkbox
                      checked={selectedClients.length === filteredClients.length && filteredClients.length > 0}
                      onCheckedChange={(checked) => handleSelectAllClients(!!checked)}
                      aria-label="Seleccionar todo"
                    />
                  </TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Teléfono</TableHead>
                  <TableHead>Ubicación</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Registrado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredClients.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                      No se encontraron clientes.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredClients.map((client) => (
                    <TableRow key={client.id} className="hover:bg-muted/50">
                      <TableCell>
                        <Checkbox
                          checked={selectedClients.includes(client.id)}
                          onCheckedChange={(checked) => handleSelectClient(client.id, !!checked)}
                          aria-label={`Seleccionar ${client.firstName} ${client.lastName}`}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${client.firstName}`} />
                            <AvatarFallback>
                              {client.firstName.charAt(0)}{client.lastName.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{client.firstName} {client.lastName}</div>
                            <div className="text-sm text-muted-foreground">{client.clientId}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{client.email}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{client.phone}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{client.city}, {client.country}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={`text-xs ${getStatusColor(client.status)}`}>
                          {getStatusText(client.status)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{client.createdAt.toLocaleDateString()}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="sm" onClick={() => handleEditClient(client)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleViewClient(client)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDeleteClient(client.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </TableComponent>
            )}
          </CardContent>
        </Card>


        {/* Modal de cliente */}
        <ClientModal
          client={selectedClient}
          open={isModalOpen}
          onOpenChange={setIsModalOpen}
        />
      </Main>
    </>
  )
}
