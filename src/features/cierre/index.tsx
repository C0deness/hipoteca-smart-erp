'use client'

import { useState, useEffect, useRef } from 'react'
import { UnifiedHeader } from '@/components/layout/unified-header'
import { Main } from '@/components/layout/main'
import {
  KanbanBoard,
  KanbanCard,
  KanbanCards,
  KanbanHeader,
  KanbanProvider,
  type DragEndEvent,
} from '@/components/ui/shadcn-io/kanban'
import { useMortgages, useDeleteMortgage } from '@/features/mortgages/hooks'
import { useClients, useDeleteClient } from '@/features/clients/hooks'
import { 
  useKanbanItems, 
  useMoveKanbanItem, 
  useCreateKanbanItem, 
  useDeleteKanbanItem,
  useSyncKanbanItems 
} from '@/features/cierre/hooks'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Download, Home, DollarSign, Calendar, User, Trash2 } from 'lucide-react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'

// Tipos para las columnas del Kanban
type Column = {
  id: string
  name: string
}

// Tipos para los items del Kanban (hipotecas o clientes)
type KanbanItem = {
  id: string
  name: string
  column: string
  mortgageId?: string
  clientId?: string
  clientName?: string
  loanAmount?: number
  closingDate?: string
  status?: string
  isClient?: boolean // Para diferenciar si es un cliente sin hipoteca
}

// Columnas del proceso de cierre
const columns: Column[] = [
  { id: 'pending', name: 'Pendiente' },
  { id: 'in-process', name: 'En Proceso' },
  { id: 'documents', name: 'Documentación' },
  { id: 'review', name: 'Revisión' },
  { id: 'closed', name: 'Cerrado' },
]

export default function Cierre() {
  const { data: mortgages = [] } = useMortgages()
  const { data: clients = [] } = useClients()
  const { data: kanbanItemsData = [], isLoading: isLoadingKanban } = useKanbanItems()
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set())
  const deleteMortgage = useDeleteMortgage()
  const deleteClient = useDeleteClient()
  const moveKanbanItem = useMoveKanbanItem()
  const createKanbanItem = useCreateKanbanItem()
  const deleteKanbanItem = useDeleteKanbanItem()
  const syncKanbanItems = useSyncKanbanItems()
  const hasSyncedRef = useRef(false)

  // Convertir datos de MongoDB a formato del componente
  const kanbanData: KanbanItem[] = kanbanItemsData.map((item: any) => ({
    id: item.id,
    name: item.name,
    column: item.column,
    mortgageId: item.mortgageId,
    clientId: item.clientId,
    clientName: item.clientName,
    loanAmount: item.loanAmount || 0,
    closingDate: item.closingDate,
    status: item.status,
    isClient: item.isClient || false,
  }))

  // Sincronizar inicialmente si no hay items (solo una vez)
  useEffect(() => {
    if (!isLoadingKanban && kanbanItemsData.length === 0 && !hasSyncedRef.current) {
      hasSyncedRef.current = true
      syncKanbanItems.mutate(undefined, {
        onSuccess: () => {
          toast.success('Items del kanban sincronizados')
        },
        onError: (error: any) => {
          toast.error(error?.message || 'Error al sincronizar items')
          hasSyncedRef.current = false // Permitir reintentar si falla
        },
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoadingKanban, kanbanItemsData.length])

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event

    if (!over || active.id === over.id) {
      return
    }

    // Buscar si el destino es una columna
    const targetColumn = columns.find(col => col.id === over.id)
    
    if (targetColumn) {
      // Mover a la columna - guardar en MongoDB
      try {
        await moveKanbanItem.mutateAsync({
          id: active.id as string,
          column: targetColumn.id,
        })
        toast.success(`Tarjeta movida a ${targetColumn.name}`)
      } catch (error: any) {
        toast.error(error?.message || 'Error al mover la tarjeta')
      }
    } else {
      // Reordenar dentro de la misma columna
      const activeItem = kanbanData.find(item => item.id === active.id)
      const overItem = kanbanData.find(item => item.id === over.id)
      
      if (activeItem && overItem && activeItem.column === overItem.column) {
        // Actualizar orden en MongoDB
        const activeIndex = kanbanData.findIndex(item => item.id === active.id)
        const overIndex = kanbanData.findIndex(item => item.id === over.id)
        
        try {
          await moveKanbanItem.mutateAsync({
            id: active.id as string,
            column: activeItem.column,
            order: overIndex,
          })
        } catch (error: any) {
          toast.error(error?.message || 'Error al reordenar la tarjeta')
        }
      }
    }
  }

  const handleDataChange = (newData: KanbanItem[]) => {
    // Esta función se llama internamente por el componente Kanban
    // No necesitamos hacer nada aquí ya que los cambios se guardan en handleDragEnd
  }

  const getStatusBadge = (status?: string) => {
    const statusConfig: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
      'UNDER_REVIEW': { label: 'En Revisión', variant: 'secondary' },
      'APPROVED': { label: 'Aprobada', variant: 'default' },
      'SIGNED': { label: 'Firmada', variant: 'default' },
      'CLOSED': { label: 'Cerrada', variant: 'outline' },
      'DENIED': { label: 'Denegada', variant: 'destructive' },
      'PENDING': { label: 'Pendiente', variant: 'secondary' },
    }
    
    const config = statusConfig[status || 'PENDING'] || statusConfig['PENDING']
    return <Badge variant={config.variant}>{config.label}</Badge>
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const toggleCard = (cardId: string) => {
    setExpandedCards(prev => {
      const newSet = new Set(prev)
      if (newSet.has(cardId)) {
        newSet.delete(cardId)
      } else {
        newSet.add(cardId)
      }
      return newSet
    })
  }

  const handleDeleteItem = async (item: KanbanItem) => {
    if (!confirm(`¿Estás seguro de que deseas eliminar ${item.isClient ? 'este cliente' : 'esta hipoteca'}?`)) {
      return
    }

    try {
      // Eliminar del kanban primero
      await deleteKanbanItem.mutateAsync(item.id)
      
      // Luego eliminar la entidad asociada (cliente o hipoteca)
      if (item.isClient && item.clientId) {
        await deleteClient.mutateAsync(item.clientId)
        toast.success('Cliente eliminado correctamente')
      } else if (item.mortgageId) {
        await deleteMortgage.mutateAsync(item.mortgageId)
        toast.success('Hipoteca eliminada correctamente')
      }
      
      // Cerrar la tarjeta si estaba expandida
      setExpandedCards(prev => {
        const newSet = new Set(prev)
        newSet.delete(item.id)
        return newSet
      })
    } catch (error: any) {
      toast.error(error?.message || 'Error al eliminar')
    }
  }

  const getClientNameParts = (fullName: string) => {
    const parts = fullName.trim().split(' ')
    return {
      firstName: parts[0] || '',
      lastName: parts.slice(1).join(' ') || '',
      fullName: fullName
    }
  }

  const handleImportClients = async () => {
    // Obtener IDs de clientes que ya tienen hipotecas en el Kanban
    const existingClientIds = new Set(
      kanbanData
        .filter(item => item.clientId)
        .map(item => item.clientId!)
    )
    
    // Obtener IDs de clientes que tienen hipotecas
    const clientsWithMortgages = new Set(
      mortgages.map((m: any) => m.clientId).filter(Boolean)
    )

    // Filtrar clientes que no tienen hipotecas o que no están en el Kanban
    const clientsToImport = clients.filter((client: any) => {
      const clientId = client.id || client.clientId
      // Importar si no tiene hipoteca o si no está ya en el Kanban
      return !clientsWithMortgages.has(clientId) && !existingClientIds.has(clientId)
    })

    if (clientsToImport.length === 0) {
      toast.info('No hay clientes nuevos para importar')
      return
    }

    // Crear items del Kanban para los clientes nuevos y guardarlos en MongoDB
    try {
      const promises = clientsToImport.map(async (client: any) => {
        const clientId = client.id || client.clientId
        // El cliente tiene un campo 'name' que se divide en firstName/lastName en el frontend
        const clientName = client.name || 'Cliente sin nombre'
        
        return createKanbanItem.mutateAsync({
          id: `client-${clientId}`,
          name: clientName,
          column: 'pending',
          clientId: clientId,
          clientName: clientName,
          loanAmount: 0,
          status: 'PENDING',
          isClient: true,
          order: 0,
        })
      })

      await Promise.all(promises)
      toast.success(`${clientsToImport.length} cliente${clientsToImport.length > 1 ? 's' : ''} importado${clientsToImport.length > 1 ? 's' : ''} a la columna Pendiente`)
    } catch (error: any) {
      toast.error(error?.message || 'Error al importar clientes')
    }
  }

  return (
    <>
      <UnifiedHeader />
      <Main>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Gestión de Cierre</h1>
              <p className="text-muted-foreground">
                Administra el proceso de cierre de hipotecas
              </p>
            </div>
            <Button onClick={handleImportClients}>
              <Download className="h-4 w-4 mr-2" />
              Importar Clientes
            </Button>
          </div>

          {/* Kanban Board */}
          <Card>
            <CardHeader>
              <CardTitle>Proceso de Cierre</CardTitle>
              <CardDescription>
                Arrastra y suelta las hipotecas entre las columnas para gestionar el proceso de cierre
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[600px] w-full">
                <KanbanProvider
                  columns={columns}
                  data={kanbanData}
                  onDragEnd={handleDragEnd}
                  onDataChange={handleDataChange}
                  className="gap-6"
                >
                  {(column) => (
                    <KanbanBoard key={column.id} id={column.id}>
                      <KanbanHeader>
                        {column.name}
                        <Badge variant="secondary" className="ml-2">
                          {kanbanData.filter(item => item.column === column.id).length}
                        </Badge>
                      </KanbanHeader>
                      <KanbanCards id={column.id}>
                        {(item) => {
                          const isExpanded = expandedCards.has(item.id)
                          const nameParts = getClientNameParts(item.clientName || item.name)
                          const displayName = isExpanded 
                            ? nameParts.fullName 
                            : `${nameParts.firstName} ${nameParts.lastName.split(' ')[0] || ''}`.trim()
                          
                          return (
                            <Collapsible open={isExpanded} onOpenChange={() => toggleCard(item.id)}>
                              <KanbanCard
                                key={item.id}
                                id={item.id}
                                name={item.name}
                                column={item.column}
                              >
                                <div 
                                  className="w-full cursor-pointer select-none"
                                  onClick={(e) => {
                                    // Expandir/comprimir con click simple
                                    e.stopPropagation()
                                    toggleCard(item.id)
                                  }}
                                >
                                  <div className="space-y-2">
                                    {/* Vista comprimida */}
                                    {!isExpanded && (
                                        <div className="flex items-start justify-between w-full">
                                          <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-sm">{displayName}</p>
                                            <p className="text-xs text-muted-foreground truncate">
                                              {item.isClient ? `Cliente: ${item.clientId}` : `ID: ${item.mortgageId}`}
                                            </p>
                                          </div>
                                          <div className="flex items-center gap-1">
                                            {getStatusBadge(item.status)}
                                          </div>
                                        </div>
                                    )}
                                    
                                    {/* Vista expandida */}
                                    {isExpanded && (
                                      <div className="space-y-2">
                                        <div className="flex items-start justify-between w-full">
                                          <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-sm">{nameParts.fullName}</p>
                                            <p className="text-xs text-muted-foreground">
                                              {item.isClient ? `Cliente: ${item.clientId}` : `ID: ${item.mortgageId}`}
                                            </p>
                                          </div>
                                          <div className="flex items-center gap-1">
                                            {getStatusBadge(item.status)}
                                          </div>
                                        </div>
                                        
                                        <div className="space-y-2 pt-2 border-t">
                                          {item.isClient ? (
                                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                              <User className="h-3 w-3" />
                                              <span>Cliente nuevo - Sin hipoteca</span>
                                            </div>
                                          ) : (
                                            <>
                                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                <DollarSign className="h-3 w-3" />
                                                <span>{formatCurrency(item.loanAmount || 0)}</span>
                                              </div>
                                              
                                              {item.closingDate && (
                                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                  <Calendar className="h-3 w-3" />
                                                  <span>{new Date(item.closingDate).toLocaleDateString('es-ES')}</span>
                                                </div>
                                              )}
                                            </>
                                          )}
                                          
                                          {/* Botón de eliminar */}
                                          <div className="pt-2">
                                            <Button
                                              variant="destructive"
                                              size="sm"
                                              className="w-full"
                                              onClick={(e) => {
                                                e.stopPropagation()
                                                handleDeleteItem(item)
                                              }}
                                            >
                                              <Trash2 className="h-3 w-3 mr-2" />
                                              Eliminar
                                            </Button>
                                          </div>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </KanbanCard>
                            </Collapsible>
                          )
                        }}
                      </KanbanCards>
                    </KanbanBoard>
                  )}
                </KanbanProvider>
              </div>
            </CardContent>
          </Card>
        </div>
      </Main>
    </>
  )
}

