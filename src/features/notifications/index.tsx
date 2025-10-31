import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { UnifiedHeader } from '@/components/layout/unified-header'
import { Main } from '@/components/layout/main'
import { 
  Bell, 
  CheckCircle,
  AlertCircle,
  Info,
  XCircle,
  Clock,
  User,
  Home,
  FileText,
  CreditCard,
  Settings,
  Trash2,
  Check,
  Filter
} from 'lucide-react'

// Datos de ejemplo para notificaciones
const mockNotifications = [
  {
    id: '1',
    type: 'INFO',
    title: 'Nueva hipoteca aprobada',
    message: 'La hipoteca de María González (CLI-001) ha sido aprobada exitosamente.',
    isRead: false,
    createdAt: new Date('2024-01-25T10:30:00'),
    category: 'MORTGAGE',
    priority: 'HIGH',
  },
  {
    id: '2',
    type: 'WARNING',
    title: 'Pago vencido',
    message: 'El pago de Carlos Rodríguez (CLI-002) está vencido desde hace 3 días.',
    isRead: false,
    createdAt: new Date('2024-01-24T14:15:00'),
    category: 'PAYMENT',
    priority: 'HIGH',
  },
  {
    id: '3',
    type: 'SUCCESS',
    title: 'Documento subido',
    message: 'Se ha subido correctamente el DNI de Ana Martín (CLI-003).',
    isRead: true,
    createdAt: new Date('2024-01-24T09:45:00'),
    category: 'DOCUMENT',
    priority: 'MEDIUM',
  },
  {
    id: '4',
    type: 'ERROR',
    title: 'Error en validación',
    message: 'Error al validar los datos de Luis García (CLI-004). Revisar información.',
    isRead: false,
    createdAt: new Date('2024-01-23T16:20:00'),
    category: 'SYSTEM',
    priority: 'HIGH',
  },
  {
    id: '5',
    type: 'INFO',
    title: 'Reunión programada',
    message: 'Reunión de equipo programada para mañana a las 10:00 AM.',
    isRead: true,
    createdAt: new Date('2024-01-23T11:00:00'),
    category: 'MEETING',
    priority: 'LOW',
  },
  {
    id: '6',
    type: 'WARNING',
    title: 'Documento pendiente',
    message: 'Faltan documentos requeridos para la hipoteca de Elena Ruiz (CLI-005).',
    isRead: false,
    createdAt: new Date('2024-01-22T13:30:00'),
    category: 'DOCUMENT',
    priority: 'MEDIUM',
  },
  {
    id: '7',
    type: 'SUCCESS',
    title: 'Sistema actualizado',
    message: 'El sistema se ha actualizado correctamente a la versión 2.1.0.',
    isRead: true,
    createdAt: new Date('2024-01-22T08:00:00'),
    category: 'SYSTEM',
    priority: 'LOW',
  },
  {
    id: '8',
    type: 'INFO',
    title: 'Nuevo cliente registrado',
    message: 'Se ha registrado un nuevo cliente: Pedro López (CLI-006).',
    isRead: true,
    createdAt: new Date('2024-01-21T15:45:00'),
    category: 'CLIENT',
    priority: 'MEDIUM',
  }
]

export function Notifications() {
  const [filterType, setFilterType] = useState<'ALL' | 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR'>('ALL')
  const [filterRead, setFilterRead] = useState<'ALL' | 'READ' | 'UNREAD'>('ALL')
  const [filterCategory, setFilterCategory] = useState<'ALL' | 'MORTGAGE' | 'PAYMENT' | 'DOCUMENT' | 'SYSTEM' | 'MEETING' | 'CLIENT'>('ALL')

  // Filtrar notificaciones
  const filteredNotifications = mockNotifications.filter(notification => {
    const matchesType = filterType === 'ALL' || notification.type === filterType
    const matchesRead = filterRead === 'ALL' || 
      (filterRead === 'READ' && notification.isRead) ||
      (filterRead === 'UNREAD' && !notification.isRead)
    const matchesCategory = filterCategory === 'ALL' || notification.category === filterCategory
    
    return matchesType && matchesRead && matchesCategory
  })

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'INFO':
        return <Info className='h-4 w-4 text-blue-600' />
      case 'SUCCESS':
        return <CheckCircle className='h-4 w-4 text-green-600' />
      case 'WARNING':
        return <AlertCircle className='h-4 w-4 text-yellow-600' />
      case 'ERROR':
        return <XCircle className='h-4 w-4 text-red-600' />
      default:
        return <Bell className='h-4 w-4 text-muted-foreground' />
    }
  }

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'INFO':
        return <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-200">Información</Badge>
      case 'SUCCESS':
        return <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">Éxito</Badge>
      case 'WARNING':
        return <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-200">Advertencia</Badge>
      case 'ERROR':
        return <Badge variant="destructive">Error</Badge>
      default:
        return <Badge variant="outline">Desconocido</Badge>
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'MORTGAGE':
        return <Home className='h-4 w-4 text-muted-foreground' />
      case 'PAYMENT':
        return <CreditCard className='h-4 w-4 text-muted-foreground' />
      case 'DOCUMENT':
        return <FileText className='h-4 w-4 text-muted-foreground' />
      case 'SYSTEM':
        return <Settings className='h-4 w-4 text-muted-foreground' />
      case 'MEETING':
        return <User className='h-4 w-4 text-muted-foreground' />
      case 'CLIENT':
        return <User className='h-4 w-4 text-muted-foreground' />
      default:
        return <Bell className='h-4 w-4 text-muted-foreground' />
    }
  }

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'HIGH':
        return <Badge variant="destructive" className="text-xs">Alta</Badge>
      case 'MEDIUM':
        return <Badge variant="outline" className="text-xs bg-orange-100 text-orange-800 border-orange-200">Media</Badge>
      case 'LOW':
        return <Badge variant="outline" className="text-xs">Baja</Badge>
      default:
        return <Badge variant="outline" className="text-xs">Normal</Badge>
    }
  }

  const markAsRead = (id: string) => {
    console.log(`Marcando notificación ${id} como leída`)
    // Aquí iría la lógica para marcar como leída
  }

  const markAllAsRead = () => {
    console.log('Marcando todas las notificaciones como leídas')
    // Aquí iría la lógica para marcar todas como leídas
  }

  const deleteNotification = (id: string) => {
    console.log(`Eliminando notificación ${id}`)
    // Aquí iría la lógica para eliminar
  }

  const unreadCount = mockNotifications.filter(n => !n.isRead).length

  return (
    <>
      <UnifiedHeader />

      <Main>
        <div className='mb-6 flex items-center justify-between'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>Notificaciones</h1>
            <p className='text-muted-foreground'>
              Gestiona las notificaciones del sistema
            </p>
          </div>
          <div className='flex gap-2'>
            <Button variant='outline' onClick={markAllAsRead}>
              <Check className='h-4 w-4 mr-2' />
              Marcar todas como leídas
            </Button>
          </div>
        </div>

        {/* Estadísticas */}
        <div className='grid gap-4 md:grid-cols-4 mb-6'>
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Total
              </CardTitle>
              <Bell className='text-muted-foreground h-4 w-4' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>{mockNotifications.length}</div>
              <p className='text-muted-foreground text-xs'>
                Notificaciones
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                No leídas
              </CardTitle>
              <Clock className='text-muted-foreground h-4 w-4' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold text-yellow-600'>{unreadCount}</div>
              <p className='text-muted-foreground text-xs'>
                Requieren atención
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Urgentes
              </CardTitle>
              <AlertCircle className='text-muted-foreground h-4 w-4' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold text-red-600'>3</div>
              <p className='text-muted-foreground text-xs'>
                Prioridad alta
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Leídas
              </CardTitle>
              <CheckCircle className='text-muted-foreground h-4 w-4' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold text-green-600'>{mockNotifications.length - unreadCount}</div>
              <p className='text-muted-foreground text-xs'>
                Procesadas
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filtros */}
        <Card className='mb-6'>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Filter className='h-5 w-5' />
              Filtros
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='flex flex-col gap-4 sm:flex-row'>
              <div className='flex-1'>
                <label className='text-sm font-medium mb-2 block'>Tipo</label>
                <Select value={filterType} onValueChange={(value: any) => setFilterType(value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Todos</SelectItem>
                    <SelectItem value="INFO">Información</SelectItem>
                    <SelectItem value="SUCCESS">Éxito</SelectItem>
                    <SelectItem value="WARNING">Advertencia</SelectItem>
                    <SelectItem value="ERROR">Error</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className='flex-1'>
                <label className='text-sm font-medium mb-2 block'>Estado</label>
                <Select value={filterRead} onValueChange={(value: any) => setFilterRead(value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar estado" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Todos</SelectItem>
                    <SelectItem value="UNREAD">No leídas</SelectItem>
                    <SelectItem value="READ">Leídas</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className='flex-1'>
                <label className='text-sm font-medium mb-2 block'>Categoría</label>
                <Select value={filterCategory} onValueChange={(value: any) => setFilterCategory(value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar categoría" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Todas</SelectItem>
                    <SelectItem value="MORTGAGE">Hipotecas</SelectItem>
                    <SelectItem value="PAYMENT">Pagos</SelectItem>
                    <SelectItem value="DOCUMENT">Documentos</SelectItem>
                    <SelectItem value="SYSTEM">Sistema</SelectItem>
                    <SelectItem value="MEETING">Reuniones</SelectItem>
                    <SelectItem value="CLIENT">Clientes</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Lista de notificaciones */}
        <div className='space-y-4'>
          {filteredNotifications.map((notification) => (
            <Card 
              key={notification.id} 
              className={`hover:shadow-md transition-shadow ${
                !notification.isRead ? 'border-l-4 border-l-blue-500 bg-blue-50/30' : ''
              }`}
            >
              <CardHeader className='pb-3'>
                <div className='flex items-start justify-between'>
                  <div className='flex items-center gap-3'>
                    {getTypeIcon(notification.type)}
                    <div>
                      <CardTitle className={`text-lg ${!notification.isRead ? 'text-blue-900' : ''}`}>
                        {notification.title}
                      </CardTitle>
                      <CardDescription className='text-sm'>
                        {notification.message}
                      </CardDescription>
                    </div>
                  </div>
                  <div className='flex items-center gap-2'>
                    {getPriorityBadge(notification.priority)}
                    {!notification.isRead && (
                      <Badge variant="default" className="bg-blue-600 text-xs">
                        Nueva
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className='pt-0'>
                <div className='flex items-center justify-between'>
                  <div className='flex items-center gap-4 text-sm text-muted-foreground'>
                    <div className='flex items-center gap-1'>
                      <Clock className='h-4 w-4' />
                      <span>{notification.createdAt.toLocaleString()}</span>
                    </div>
                    <div className='flex items-center gap-2'>
                      {getCategoryIcon(notification.category)}
                      <span className='capitalize'>{notification.category.toLowerCase()}</span>
                    </div>
                    <div className='flex items-center gap-2'>
                      {getTypeBadge(notification.type)}
                    </div>
                  </div>
                  
                  <div className='flex gap-2'>
                    {!notification.isRead && (
                      <Button 
                        variant='outline' 
                        size='sm'
                        onClick={() => markAsRead(notification.id)}
                        className='gap-2'
                      >
                        <CheckCircle className='h-4 w-4' />
                        Marcar leída
                      </Button>
                    )}
                    <Button 
                      variant='outline' 
                      size='sm'
                      onClick={() => deleteNotification(notification.id)}
                      className='gap-2'
                    >
                      <Trash2 className='h-4 w-4' />
                      Eliminar
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredNotifications.length === 0 && (
          <Card className='text-center py-12'>
            <CardContent>
              <Bell className='h-12 w-12 mx-auto text-muted-foreground mb-4' />
              <CardTitle>No se encontraron notificaciones</CardTitle>
              <CardDescription className='mb-4'>
                No hay notificaciones que coincidan con los filtros seleccionados
              </CardDescription>
            </CardContent>
          </Card>
        )}
      </Main>
    </>
  )
}
