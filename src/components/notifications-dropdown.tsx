import { useState } from 'react'
import { Bell, CheckCircle, AlertCircle, Info, XCircle, Check } from 'lucide-react'
import { useNavigate } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { useNotifications, useMarkNotificationRead } from '@/features/notifications/hooks'
import { cn } from '@/lib/utils'

export function NotificationsDropdown() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const { data: notifications = [], isLoading } = useNotifications()
  const markRead = useMarkNotificationRead()

  // Mostrar todas las notificaciones en el dropdown (ordenadas por fecha, más recientes primero)
  const unreadNotifications = notifications.filter((n: any) => !n.read)
  const unreadCount = unreadNotifications.length
  // Ordenar todas las notificaciones por fecha (más recientes primero)
  const displayNotifications = [...notifications].sort((a: any, b: any) => {
    const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0
    const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0
    return dateB - dateA
  })

  const handleMarkAsRead = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    await markRead.mutateAsync(id)
  }

  const handleMarkAllAsRead = async () => {
    const unreadIds = unreadNotifications.map((n: any) => n.id)
    await Promise.all(unreadIds.map(id => markRead.mutateAsync(id)))
  }

  const getTypeIcon = (type: string) => {
    const iconClass = 'h-4 w-4'
    switch (type) {
      case 'INFO':
        return <Info className={cn(iconClass, 'text-blue-600')} />
      case 'SUCCESS':
        return <CheckCircle className={cn(iconClass, 'text-green-600')} />
      case 'WARNING':
        return <AlertCircle className={cn(iconClass, 'text-yellow-600')} />
      case 'ERROR':
        return <XCircle className={cn(iconClass, 'text-red-600')} />
      default:
        return <Bell className={cn(iconClass, 'text-muted-foreground')} />
    }
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)

    if (minutes < 1) return 'Hace unos momentos'
    if (minutes < 60) return `Hace ${minutes} min`
    if (hours < 24) return `Hace ${hours}h`
    if (days < 7) return `Hace ${days}d`
    return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label="Notificaciones"
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold">Notificaciones</h3>
            {unreadCount > 0 && (
              <Badge variant="secondary" className="text-xs">
                {unreadCount} sin leer
              </Badge>
            )}
          </div>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleMarkAllAsRead}
              className="h-7 text-xs"
            >
              <Check className="h-3 w-3 mr-1" />
              Marcar todas
            </Button>
          )}
        </div>

        <ScrollArea className="h-[400px]">
          {isLoading ? (
            <div className="p-4 text-center text-sm text-muted-foreground">
              Cargando...
            </div>
          ) : displayNotifications.length === 0 ? (
            <div className="p-8 text-center">
              <Bell className="h-12 w-12 mx-auto mb-2 text-muted-foreground opacity-50" />
              <p className="text-sm text-muted-foreground">
                No hay notificaciones sin leer
              </p>
            </div>
          ) : (
            <div className="divide-y">
              {displayNotifications.map((notification: any, index: number) => {
                const isUnread = !notification.read
                return (
                  <div
                    key={notification.id || index}
                    className={cn(
                      'p-4 hover:bg-accent transition-colors cursor-pointer',
                      isUnread && 'bg-blue-50/50 dark:bg-blue-950/20'
                    )}
                    onClick={() => {
                      if (isUnread) {
                        markRead.mutate(notification.id)
                      }
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5">
                        {getTypeIcon(notification.type || 'INFO')}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p
                            className={cn(
                              'text-sm font-medium',
                              isUnread && 'font-semibold'
                            )}
                          >
                            {notification.title || 'Notificación'}
                          </p>
                          {isUnread && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              onClick={(e) => handleMarkAsRead(notification.id, e)}
                            >
                              <Check className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                          {notification.message || ''}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {formatDate(notification.createdAt)}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </ScrollArea>

        <Separator />
        <div className="p-2">
          <Button
            variant="ghost"
            className="w-full text-xs"
            onClick={() => {
              setOpen(false)
              navigate({ to: '/notifications' })
            }}
          >
            {displayNotifications.length > 0 
              ? 'Ver todas las notificaciones'
              : 'Ver notificaciones'}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

