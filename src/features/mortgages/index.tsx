import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { UnifiedHeader } from '@/components/layout/unified-header'
import { Main } from '@/components/layout/main'
import { 
  Home, 
  Plus,
} from 'lucide-react'
import { MortgageModal } from './components/mortgage-modal'
import { type Mortgage } from '@/types/hipoteca'
import { useMortgages, useDeleteMortgage, useUpdateMortgage } from './hooks'
import { MortgagesTable } from './components/mortgages-table'

// Datos reales vendrán de la API

export function Mortgages() {
  const [selectedMortgage, setSelectedMortgage] = useState<Mortgage | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const { data: items = [] } = useMortgages()
  const deleteMortgage = useDeleteMortgage()
  const updateMortgage = useUpdateMortgage()

  const rows = useMemo(() => {
    return items.map((m: any) => ({
      id: m.id,
      client: {
        id: m.clientId,
        firstName: m.clientName?.split(' ')[0] || m.clientId || 'Cliente',
        lastName: m.clientName?.split(' ').slice(1).join(' ') || '',
        clientId: m.clientId,
        email: m.clientEmail || '',
        phone: '',
        address: '',
        city: '',
        postalCode: '',
        country: '',
        status: 'ACTIVE' as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      amount: m.amount,
      interestRate: m.interestRate,
      termMonths: m.termMonths,
      monthlyPayment: m.monthlyPayment || 0,
      status: (m.status || 'UNDER_REVIEW') as Mortgage['status'],
      startDate: m.startDate ? new Date(m.startDate) : undefined,
      endDate: m.endDate ? new Date(m.endDate) : undefined,
      notes: m.notes,
      createdAt: m.createdAt ? new Date(m.createdAt) : new Date(),
      updatedAt: m.updatedAt ? new Date(m.updatedAt) : new Date(),
      userId: m.userId || '',
      user: {
        id: m.userId || '',
        email: '',
        password: '',
        role: 'USER' as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    })) as Mortgage[]
  }, [items])

  const handleEditMortgage = (mortgage: Mortgage) => {
    setSelectedMortgage(mortgage)
    setIsModalOpen(true)
  }

  const handleNewMortgage = () => {
    setSelectedMortgage(null)
    setIsModalOpen(true)
  }

  const handleViewMortgage = (mortgage: Mortgage) => {
    setSelectedMortgage(mortgage)
    setIsModalOpen(true)
  }

  const handleDeleteMortgage = async (mortgageId: string) => {
    if (confirm('¿Estás seguro de que deseas eliminar esta hipoteca?')) {
      await deleteMortgage.mutateAsync(mortgageId)
    }
  }

  const handleStatusChange = async (
    mortgageId: string,
    newStatus: Mortgage['status']
  ) => {
    try {
      await updateMortgage.mutateAsync({
        id: mortgageId,
        data: { status: newStatus },
      })
    } catch (error) {
      console.error('Error al actualizar el estado:', error)
    }
  }

  return (
    <>
      <UnifiedHeader />

      <Main>
        <div className='mb-6 flex items-center justify-between'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>Gestión de Hipotecas</h1>
            <p className='text-muted-foreground'>
              Administra los préstamos hipotecarios de tus clientes
            </p>
          </div>
          <Button onClick={handleNewMortgage} className='gap-2'>
            <Plus className='h-4 w-4' />
            Nueva Hipoteca
          </Button>
        </div>

        {/* Tabla de hipotecas */}
        <Card>
          <CardContent className='p-6'>
            {rows.length === 0 ? (
              <div className='text-center py-12'>
                <Home className='h-12 w-12 mx-auto text-muted-foreground mb-4' />
                <CardTitle>No se encontraron hipotecas</CardTitle>
                <CardDescription className='mb-4'>
                  Comienza agregando tu primera hipoteca
                </CardDescription>
                <Button onClick={handleNewMortgage}>
                  <Plus className='h-4 w-4 mr-2' />
                  Agregar Hipoteca
                </Button>
              </div>
            ) : (
              <MortgagesTable
                data={rows}
                onEdit={handleEditMortgage}
                onView={handleViewMortgage}
                onDelete={handleDeleteMortgage}
                onStatusChange={handleStatusChange}
              />
            )}
          </CardContent>
        </Card>

        {/* Modal de hipoteca */}
        <MortgageModal
          mortgage={selectedMortgage}
          open={isModalOpen}
          onOpenChange={setIsModalOpen}
        />
      </Main>
    </>
  )
}
