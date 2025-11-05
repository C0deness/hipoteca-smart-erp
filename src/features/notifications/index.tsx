import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { useNotifications, useMarkNotificationRead } from './hooks'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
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
  Check,
  Filter
} from 'lucide-react'
import { toast } from 'sonner'

export function Notifications() {
  const [filterType, setFilterType] = useState<'ALL' | 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR'>('ALL')
  const [filterRead, setFilterRead] = useState<'ALL' | 'READ' | 'UNREAD'>('ALL')
  const [filterCategory, setFilterCategory] = useState<'ALL' | 'MORTGAGE' | 'PAYMENT' | 'DOCUMENT' | 'SYSTEM' | 'MEETING' | 'CLIENT'>('ALL')
  
  // Usar datos reales de la API
  const { data: apiNotifications = [], isLoading } = useNotifications()
  const markRead = useMarkNotificationRead()
  
  // Mapear datos de la API al formato esperado
  const allNotifications = apiNotifications.map((n: any) => ({
    ...n,
    isRead: n.read || false,
    createdAt: n.createdAt ? new Date(n.createdAt) : new Date(),
    category: n.category || 'SYSTEM',
    priority: n.priority || 'MEDIUM',
  }))

  // Ordenar por fecha (más recientes primero)
  const sortedNotifications = [...allNotifications].sort((a, b) => {
    return b.createdAt.getTime() - a.createdAt.getTime()
  })

  // Filtrar notificaciones
  const filteredNotifications = sortedNotifications.filter(notification => {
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

  const handleMarkAsRead = async (id: string) => {
    try {
      await markRead.mutateAsync(id)
      toast.success('Notificación marcada como leída')
    } catch (error) {
      toast.error('Error al marcar como leída')
    }
  }

  const handleMarkAllAsRead = async () => {
    const unreadNotifications = filteredNotifications.filter(n => !n.isRead)
    if (unreadNotifications.length === 0) {
      toast.info('No hay notificaciones sin leer')
      return
    }

    try {
      await Promise.all(unreadNotifications.map(n => markRead.mutateAsync(n.id)))
      toast.success(`${unreadNotifications.length} notificaciones marcadas como leídas`)
    } catch (error) {
      toast.error('Error al marcar notificaciones como leídas')
    }
  }

  const formatDate = (date: Date) => {
    return date.toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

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
          <Button 
            variant='outline' 
            onClick={handleMarkAllAsRead}
            disabled={isLoading || filteredNotifications.filter(n => !n.isRead).length === 0}
          >
            <Check className='h-4 w-4 mr-2' />
            Marcar todas como leídas
          </Button>
        </div>

        {/* Filtros */}
        <div className='mb-6 flex flex-col gap-4 sm:flex-row'>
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

        {/* Tabla de notificaciones */}
        <div className='border rounded-lg'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className='w-12'></TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Título</TableHead>
                <TableHead>Mensaje</TableHead>
                <TableHead>Categoría</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className='text-right'>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} className='text-center py-8'>
                    Cargando notificaciones...
                  </TableCell>
                </TableRow>
              ) : filteredNotifications.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className='text-center py-8'>
                    <Bell className='h-12 w-12 mx-auto text-muted-foreground mb-4 opacity-50' />
                    <p className='text-muted-foreground'>
                      No se encontraron notificaciones
                    </p>
                  </TableCell>
                </TableRow>
              ) : (
                filteredNotifications.map((notification) => (
                  <TableRow 
                    key={notification.id}
                    className={!notification.isRead ? 'bg-blue-50/30 dark:bg-blue-950/20' : ''}
                  >
                    <TableCell>
                      {getTypeIcon(notification.type)}
                    </TableCell>
                    <TableCell>
                      {getTypeBadge(notification.type)}
                    </TableCell>
                    <TableCell className='font-medium'>
                      {notification.title}
                    </TableCell>
                    <TableCell className='max-w-md'>
                      <p className='truncate text-sm text-muted-foreground'>
                        {notification.message}
                      </p>
                    </TableCell>
                    <TableCell>
                      <Badge variant='outline' className='capitalize'>
                        {notification.category.toLowerCase()}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className='flex items-center gap-1 text-sm text-muted-foreground'>
                        <Clock className='h-3 w-3' />
                        {formatDate(notification.createdAt)}
                      </div>
                    </TableCell>
                    <TableCell>
                      {notification.isRead ? (
                        <Badge variant='outline' className='bg-green-100 text-green-800 border-green-200'>
                          Leída
                        </Badge>
                      ) : (
                        <Badge variant='default' className='bg-blue-600'>
                          No leída
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className='text-right'>
                      {!notification.isRead && (
                        <Button
                          variant='ghost'
                          size='sm'
                          onClick={() => handleMarkAsRead(notification.id)}
                          className='gap-1'
                        >
                          <CheckCircle className='h-4 w-4' />
                          Marcar leída
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Main>
    </>
  )
}
