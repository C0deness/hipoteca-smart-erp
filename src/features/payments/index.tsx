import { useState } from 'react'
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
  CreditCard, 
  Search as SearchIcon, 
  DollarSign,
  Calendar,
  CheckCircle,
  Clock,
  AlertCircle,
  XCircle,
  Eye,
  Download,
  List,
  Table
} from 'lucide-react'
import { usePayments } from './hooks'

export function Payments() {
  const { data: paymentsData = [] } = usePayments()
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'PAID' | 'PENDING' | 'OVERDUE' | 'CANCELLED'>('ALL')
  const [viewMode, setViewMode] = useState<'list' | 'table'>('list')

  // Usar datos reales de la API
  const allPayments = paymentsData.map((p: any) => ({
    ...p,
    dueDate: p.dueDate ? new Date(p.dueDate) : null,
    paidDate: p.paidDate ? new Date(p.paidDate) : null,
    createdAt: p.createdAt ? new Date(p.createdAt) : new Date(),
    clientName: p.clientName || 'Cliente desconocido',
    status: p.status || 'PENDING',
  }))
  // Filtrar pagos
  const filteredPayments = allPayments.filter((payment: any) => {
    const matchesSearch = 
      (payment.clientName || '').toLowerCase().includes(search.toLowerCase()) ||
      (payment.clientId || '').toLowerCase().includes(search.toLowerCase()) ||
      (payment.mortgageId || '').toLowerCase().includes(search.toLowerCase()) ||
      (payment.reference && payment.reference.toLowerCase().includes(search.toLowerCase()))
    
    const matchesStatus = filterStatus === 'ALL' || payment.status === filterStatus
    
    return matchesSearch && matchesStatus
  })

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PAID':
        return <Badge variant="default">Pagado</Badge>
      case 'PENDING':
        return <Badge variant="secondary">Pendiente</Badge>
      case 'OVERDUE':
        return <Badge variant="destructive">Vencido</Badge>
      case 'CANCELLED':
        return <Badge variant="outline">Cancelado</Badge>
      default:
        return <Badge variant="outline">Desconocido</Badge>
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PAID':
        return <CheckCircle className='h-4 w-4 text-muted-foreground' />
      case 'PENDING':
        return <Clock className='h-4 w-4 text-muted-foreground' />
      case 'OVERDUE':
        return <AlertCircle className='h-4 w-4 text-muted-foreground' />
      case 'CANCELLED':
        return <XCircle className='h-4 w-4 text-muted-foreground' />
      default:
        return <AlertCircle className='h-4 w-4 text-muted-foreground' />
    }
  }

  const getMethodBadge = (method: string) => {
    switch (method) {
      case 'TRANSFER':
        return <Badge variant="outline">Transferencia</Badge>
      case 'CARD':
        return <Badge variant="outline">Tarjeta</Badge>
      case 'CASH':
        return <Badge variant="outline">Efectivo</Badge>
      default:
        return <Badge variant="outline">Desconocido</Badge>
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)
  }

  const isOverdue = (dueDate: Date) => {
    return new Date() > dueDate
  }

  // Componente para vista de lista (actual)
  const ListView = () => (
    <div className='space-y-4'>
      {filteredPayments.map((payment) => (
        <Card key={payment.id} className='hover:shadow-md transition-shadow'>
          <CardContent className='pt-6'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-4'>
                <div className='flex items-center gap-2'>
                  {getStatusIcon(payment.status)}
                  <div>
                    <h3 className='font-semibold'>{payment.clientName}</h3>
                    <p className='text-sm text-muted-foreground'>
                      {payment.clientId} • {payment.mortgageId}
                    </p>
                  </div>
                </div>
              </div>

              <div className='flex items-center gap-4'>
                <div className='text-right'>
                  <p className='text-lg font-bold'>{formatCurrency(payment.amount)}</p>
                  <p className='text-sm text-muted-foreground'>
                    Vence: {payment.dueDate.toLocaleDateString()}
                  </p>
                </div>

                <div className='flex items-center gap-2'>
                  {getStatusBadge(payment.status)}
                  {getMethodBadge(payment.method)}
                </div>

                <div className='flex gap-1'>
                  <Button variant='outline' size='sm'>
                    <Eye className='h-4 w-4' />
                  </Button>
                  <Button variant='outline' size='sm'>
                    <Download className='h-4 w-4' />
                  </Button>
                </div>
              </div>
            </div>

            {payment.paidDate && (
              <div className='mt-4 pt-4 border-t'>
                <div className='flex justify-between text-sm'>
                  <span className='text-muted-foreground'>Fecha de Pago:</span>
                  <span>{payment.paidDate.toLocaleDateString()}</span>
                </div>
                {payment.reference && (
                  <div className='flex justify-between text-sm'>
                    <span className='text-muted-foreground'>Referencia:</span>
                    <span className='font-mono'>{payment.reference}</span>
                  </div>
                )}
              </div>
            )}

            {payment.status === 'OVERDUE' && (
              <div className='mt-4 p-3 bg-muted border border-border rounded-md'>
                <div className='flex items-center gap-2'>
                  <AlertCircle className='h-4 w-4 text-muted-foreground' />
                  <p className='text-sm text-foreground font-medium'>
                    Pago vencido desde {payment.dueDate.toLocaleDateString()}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )

  // Componente para vista de tabla (compacta)
  const TableView = () => (
    <Card>
      <CardContent className='p-0'>
        <TableComponent>
          <TableHeader>
            <TableRow>
              <TableHead>Cliente</TableHead>
              <TableHead>Hipoteca</TableHead>
              <TableHead>Monto</TableHead>
              <TableHead>Fecha Vencimiento</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Método</TableHead>
              <TableHead>Referencia</TableHead>
              <TableHead className='text-right'>Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredPayments.map((payment) => (
              <TableRow key={payment.id}>
                <TableCell>
                  <div>
                    <div className='font-medium'>{payment.clientName}</div>
                    <div className='text-sm text-muted-foreground'>{payment.clientId}</div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className='font-mono text-sm'>{payment.mortgageId}</div>
                </TableCell>
                <TableCell>
                  <div className='font-medium'>{formatCurrency(payment.amount)}</div>
                </TableCell>
                <TableCell>
                  <div className='text-sm'>{payment.dueDate.toLocaleDateString()}</div>
                  {payment.paidDate && (
                    <div className='text-xs text-muted-foreground'>
                      Pagado: {payment.paidDate.toLocaleDateString()}
                    </div>
                  )}
                </TableCell>
                <TableCell>
                  {getStatusBadge(payment.status)}
                </TableCell>
                <TableCell>
                  {getMethodBadge(payment.method)}
                </TableCell>
                <TableCell>
                  {payment.reference ? (
                    <div className='font-mono text-sm'>{payment.reference}</div>
                  ) : (
                    <span className='text-muted-foreground'>-</span>
                  )}
                </TableCell>
                <TableCell className='text-right'>
                  <div className='flex justify-end gap-1'>
                    <Button variant='ghost' size='sm'>
                      <Eye className='h-4 w-4' />
                    </Button>
                    <Button variant='ghost' size='sm'>
                      <Download className='h-4 w-4' />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </TableComponent>
      </CardContent>
    </Card>
  )

  // Estadísticas calculadas desde datos reales
  const totalPaid = allPayments
    .filter((p: any) => p.status === 'PAID')
    .reduce((sum: number, p: any) => sum + (p.amount || 0), 0)
  
  const totalPending = allPayments
    .filter((p: any) => p.status === 'PENDING')
    .reduce((sum: number, p: any) => sum + (p.amount || 0), 0)
  
  const totalOverdue = allPayments
    .filter((p: any) => {
      if (!p.dueDate) return false
      const dueDate = new Date(p.dueDate)
      return dueDate < new Date() && p.status !== 'PAID'
    })
    .reduce((sum: number, p: any) => sum + (p.amount || 0), 0)

  return (
    <>
      <UnifiedHeader />

      <Main>
        <div className='mb-6'>
          <h1 className='text-2xl font-bold tracking-tight'>Gestión de Pagos</h1>
          <p className='text-muted-foreground'>
            Administra los pagos de hipotecas y cuotas mensuales
          </p>
        </div>

        {/* Estadísticas */}
        <div className='grid gap-4 md:grid-cols-3 mb-6'>
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Total Pagado
              </CardTitle>
              <CheckCircle className='text-muted-foreground h-4 w-4' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>{formatCurrency(totalPaid)}</div>
              <p className='text-muted-foreground text-xs'>
                Pagos completados
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Pendiente
              </CardTitle>
              <Clock className='text-muted-foreground h-4 w-4' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>{formatCurrency(totalPending)}</div>
              <p className='text-muted-foreground text-xs'>
                Por cobrar
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Vencido
              </CardTitle>
              <AlertCircle className='text-muted-foreground h-4 w-4' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>{formatCurrency(totalOverdue)}</div>
              <p className='text-muted-foreground text-xs'>
                Requiere atención
              </p>
            </CardContent>
          </Card>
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
                  placeholder='Buscar por cliente, referencia o ID...'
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
                  Todos
                </Button>
                <Button
                  variant={filterStatus === 'PAID' ? 'default' : 'outline'}
                  onClick={() => setFilterStatus('PAID')}
                  size='sm'
                >
                  Pagados
                </Button>
                <Button
                  variant={filterStatus === 'PENDING' ? 'default' : 'outline'}
                  onClick={() => setFilterStatus('PENDING')}
                  size='sm'
                >
                  Pendientes
                </Button>
                <Button
                  variant={filterStatus === 'OVERDUE' ? 'default' : 'outline'}
                  onClick={() => setFilterStatus('OVERDUE')}
                  size='sm'
                >
                  Vencidos
                </Button>
                <Button
                  variant={filterStatus === 'CANCELLED' ? 'default' : 'outline'}
                  onClick={() => setFilterStatus('CANCELLED')}
                  size='sm'
                >
                  Cancelados
                </Button>
              </div>
              <div className='flex gap-2'>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'outline'}
                  onClick={() => setViewMode('list')}
                  size='sm'
                  className='gap-2'
                >
                  <List className='h-4 w-4' />
                  Lista
                </Button>
                <Button
                  variant={viewMode === 'table' ? 'default' : 'outline'}
                  onClick={() => setViewMode('table')}
                  size='sm'
                  className='gap-2'
                >
                  <Table className='h-4 w-4' />
                  Tabla
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Lista de pagos */}
        {viewMode === 'list' ? <ListView /> : <TableView />}

        {filteredPayments.length === 0 && (
          <Card className='text-center py-12'>
            <CardContent>
              <CreditCard className='h-12 w-12 mx-auto text-muted-foreground mb-4' />
              <CardTitle>No se encontraron pagos</CardTitle>
              <CardDescription className='mb-4'>
                {search || filterStatus !== 'ALL'
                  ? 'Intenta ajustar los filtros de búsqueda'
                  : 'No hay pagos registrados en el sistema'
                }
              </CardDescription>
            </CardContent>
          </Card>
        )}
      </Main>
    </>
  )
}
