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
import { UnifiedHeader } from '@/components/layout/unified-header'
import { Main } from '@/components/layout/main'
import { 
  Home, 
  Plus, 
  Search as SearchIcon, 
  Edit,
  Eye,
  DollarSign,
  Calendar,
  Percent,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Grid3X3,
  List
} from 'lucide-react'
import { MortgageModal } from './components/mortgage-modal'
import { type Mortgage } from '@/types/hipoteca'
import { useMortgages, useDeleteMortgage } from './hooks'

// Datos reales vendrán de la API

export function Mortgages() {
  const [search, setSearch] = useState('')
  const [selectedMortgage, setSelectedMortgage] = useState<Mortgage | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'PENDING' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'CLOSED'>('ALL')
  const [viewMode, setViewMode] = useState<'cards' | 'list'>('cards')

  const { data: items = [] } = useMortgages()
  const deleteMortgage = useDeleteMortgage()

  const rows = useMemo(() => {
    return items.map((m: any) => ({
      id: m.id,
      client: {
        firstName: m.clientName || m.clientId,
        lastName: '',
        clientId: m.clientId,
        email: '',
      },
      amount: m.amount,
      interestRate: m.interestRate,
      termMonths: m.termMonths,
      monthlyPayment: m.monthlyPayment || 0,
      status: m.status as Mortgage['status'],
      startDate: m.startDate ? new Date(m.startDate) : undefined,
      endDate: m.endDate ? new Date(m.endDate) : undefined,
      notes: m.notes,
    })) as Mortgage[]
  }, [items])

  // Filtrar hipotecas
  const filteredMortgages = rows.filter(mortgage => {
    const matchesSearch = 
      mortgage.client.firstName.toLowerCase().includes(search.toLowerCase()) ||
      mortgage.client.lastName.toLowerCase().includes(search.toLowerCase()) ||
      mortgage.client.email.toLowerCase().includes(search.toLowerCase()) ||
      mortgage.client.clientId.toLowerCase().includes(search.toLowerCase())
    
    const matchesStatus = filterStatus === 'ALL' || mortgage.status === filterStatus
    
    return matchesSearch && matchesStatus
  })

  const getStatusBadge = (status: Mortgage['status']) => {
    switch (status) {
      case 'APPROVED':
        return <Badge variant="default" className="bg-green-100 text-green-800">Aprobada</Badge>
      case 'UNDER_REVIEW':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">En Revisión</Badge>
      case 'PENDING':
        return <Badge variant="outline" className="bg-blue-100 text-blue-800">Pendiente</Badge>
      case 'REJECTED':
        return <Badge variant="destructive">Rechazada</Badge>
      case 'CLOSED':
        return <Badge variant="outline" className="bg-gray-100 text-gray-800">Cerrada</Badge>
      default:
        return <Badge variant="outline">Desconocido</Badge>
    }
  }

  const getStatusIcon = (status: Mortgage['status']) => {
    switch (status) {
      case 'APPROVED':
        return <CheckCircle className='h-4 w-4 text-green-600' />
      case 'UNDER_REVIEW':
        return <Clock className='h-4 w-4 text-yellow-600' />
      case 'PENDING':
        return <AlertCircle className='h-4 w-4 text-blue-600' />
      case 'REJECTED':
        return <XCircle className='h-4 w-4 text-red-600' />
      case 'CLOSED':
        return <CheckCircle className='h-4 w-4 text-gray-600' />
      default:
        return <AlertCircle className='h-4 w-4' />
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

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
    await deleteMortgage.mutateAsync(mortgageId)
  }

  const getStatusColor = (status: Mortgage['status']) => {
    switch (status) {
      case 'APPROVED':
        return 'bg-green-100 text-green-800'
      case 'UNDER_REVIEW':
        return 'bg-yellow-100 text-yellow-800'
      case 'PENDING':
        return 'bg-blue-100 text-blue-800'
      case 'REJECTED':
        return 'bg-red-100 text-red-800'
      case 'CLOSED':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusText = (status: Mortgage['status']) => {
    switch (status) {
      case 'APPROVED':
        return 'Aprobada'
      case 'UNDER_REVIEW':
        return 'En Revisión'
      case 'PENDING':
        return 'Pendiente'
      case 'REJECTED':
        return 'Rechazada'
      case 'CLOSED':
        return 'Cerrada'
      default:
        return 'Desconocido'
    }
  }

  // Componente para vista de tarjetas
  const CardsView = () => (
    <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-3'>
      {filteredMortgages.map((mortgage) => (
        <Card key={mortgage.id} className='hover:shadow-md transition-shadow'>
          <CardHeader className='pb-3'>
            <div className='flex items-start justify-between'>
              <div className='flex items-center space-x-3'>
                <Avatar className='h-12 w-12'>
                  <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${mortgage.client.firstName}`} />
                  <AvatarFallback>
                    {mortgage.client.firstName.charAt(0)}{mortgage.client.lastName.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle className='text-lg'>{mortgage.client.firstName} {mortgage.client.lastName}</CardTitle>
                  <CardDescription className='text-sm'>{mortgage.client.clientId}</CardDescription>
                </div>
              </div>
              <Badge className={`text-xs ${getStatusColor(mortgage.status)}`}>
                {getStatusText(mortgage.status)}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className='pt-0'>
            <div className='space-y-2 text-sm'>
              <div className='flex items-center space-x-2 text-muted-foreground'>
                <DollarSign className='h-4 w-4' />
                <span>{formatCurrency(mortgage.amount)}</span>
              </div>
              <div className='flex items-center space-x-2 text-muted-foreground'>
                <Percent className='h-4 w-4' />
                <span>{mortgage.interestRate}% TAE</span>
              </div>
              <div className='flex items-center space-x-2 text-muted-foreground'>
                <Calendar className='h-4 w-4' />
                <span>{mortgage.termMonths} meses</span>
              </div>
              <div className='flex items-center space-x-2 text-muted-foreground'>
                <DollarSign className='h-4 w-4' />
                <span>Cuota: {formatCurrency(mortgage.monthlyPayment)}</span>
              </div>
            </div>
            <div className='flex justify-end space-x-2 mt-4'>
              <Button variant='outline' size='sm' onClick={() => handleEditMortgage(mortgage)}>
                <Edit className='h-4 w-4' />
              </Button>
              <Button variant='outline' size='sm' onClick={() => handleViewMortgage(mortgage)}>
                <Eye className='h-4 w-4' />
              </Button>
              <Button variant='outline' size='sm' onClick={() => handleDeleteMortgage(mortgage.id)}>
                <XCircle className='h-4 w-4' />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )

  // Componente para vista de lista
  const ListView = () => (
    <div className='space-y-4'>
      {filteredMortgages.map((mortgage) => (
        <Card key={mortgage.id} className='hover:shadow-md transition-shadow'>
          <CardContent className='p-4'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center space-x-4'>
                <Avatar className='h-10 w-10'>
                  <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${mortgage.client.firstName}`} />
                  <AvatarFallback>
                    {mortgage.client.firstName.charAt(0)}{mortgage.client.lastName.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className='font-medium'>{mortgage.client.firstName} {mortgage.client.lastName}</div>
                  <div className='text-sm text-muted-foreground'>{mortgage.client.clientId}</div>
                  <div className='text-sm text-muted-foreground'>{mortgage.client.email}</div>
                </div>
              </div>
              
              <div className='flex items-center space-x-4'>
                <div className='text-right'>
                  <div className='text-sm font-medium'>{formatCurrency(mortgage.amount)}</div>
                  <div className='text-xs text-muted-foreground'>{mortgage.interestRate}% TAE</div>
                  <div className='text-xs text-muted-foreground'>{mortgage.termMonths} meses</div>
                  <div className='text-xs text-muted-foreground'>Cuota: {formatCurrency(mortgage.monthlyPayment)}</div>
                </div>
                
                <Badge className={`text-xs ${getStatusColor(mortgage.status)}`}>
                  {getStatusText(mortgage.status)}
                </Badge>
                
                <div className='flex items-center space-x-1'>
                  <Button variant='ghost' size='sm' onClick={() => handleEditMortgage(mortgage)}>
                    <Edit className='h-4 w-4' />
                  </Button>
                  <Button variant='ghost' size='sm' onClick={() => handleViewMortgage(mortgage)}>
                    <Eye className='h-4 w-4' />
                  </Button>
                  <Button variant='ghost' size='sm' onClick={() => handleDeleteMortgage(mortgage.id)}>
                    <XCircle className='h-4 w-4' />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )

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
                  placeholder='Buscar por cliente, email o ID...'
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className='w-full'
                />
              </div>
              <div className='flex gap-2 flex-wrap'>
                <Button
                  variant={filterStatus === 'ALL' ? 'default' : 'outline'}
                  onClick={() => setFilterStatus('ALL')}
                  size='sm'
                >
                  Todas
                </Button>
                <Button
                  variant={filterStatus === 'PENDING' ? 'default' : 'outline'}
                  onClick={() => setFilterStatus('PENDING')}
                  size='sm'
                >
                  Pendientes
                </Button>
                <Button
                  variant={filterStatus === 'UNDER_REVIEW' ? 'default' : 'outline'}
                  onClick={() => setFilterStatus('UNDER_REVIEW')}
                  size='sm'
                >
                  En Revisión
                </Button>
                <Button
                  variant={filterStatus === 'APPROVED' ? 'default' : 'outline'}
                  onClick={() => setFilterStatus('APPROVED')}
                  size='sm'
                >
                  Aprobadas
                </Button>
                <Button
                  variant={filterStatus === 'REJECTED' ? 'default' : 'outline'}
                  onClick={() => setFilterStatus('REJECTED')}
                  size='sm'
                >
                  Rechazadas
                </Button>
                <Button
                  variant={filterStatus === 'CLOSED' ? 'default' : 'outline'}
                  onClick={() => setFilterStatus('CLOSED')}
                  size='sm'
                >
                  Cerradas
                </Button>
              </div>
              <div className='flex gap-2'>
                <Button
                  variant={viewMode === 'cards' ? 'default' : 'outline'}
                  onClick={() => setViewMode('cards')}
                  size='sm'
                  className='gap-2'
                >
                  <Grid3X3 className='h-4 w-4' />
                  Tarjetas
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'outline'}
                  onClick={() => setViewMode('list')}
                  size='sm'
                  className='gap-2'
                >
                  <List className='h-4 w-4' />
                  Lista
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Lista de hipotecas */}
        {viewMode === 'cards' ? <CardsView /> : <ListView />}

        {filteredMortgages.length === 0 && (
          <Card className='text-center py-12'>
            <CardContent>
              <Home className='h-12 w-12 mx-auto text-muted-foreground mb-4' />
              <CardTitle>No se encontraron hipotecas</CardTitle>
              <CardDescription className='mb-4'>
                {search || filterStatus !== 'ALL' 
                  ? 'Intenta ajustar los filtros de búsqueda'
                  : 'Comienza agregando tu primera hipoteca'
                }
              </CardDescription>
              <Button onClick={handleNewMortgage}>
                <Plus className='h-4 w-4 mr-2' />
                Agregar Hipoteca
              </Button>
            </CardContent>
          </Card>
        )}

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
