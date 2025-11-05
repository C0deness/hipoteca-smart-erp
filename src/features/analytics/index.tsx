import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Main } from '@/components/layout/main'
import { Header } from '@/components/layout/header'
import { Search } from '@/components/search'
import { ThemeToggle } from '@/components/theme-toggle'
import { ThemeSwitch } from '@/components/theme-switch'
import { FullscreenToggle } from '@/components/fullscreen-toggle'
import { ConfigDrawer } from '@/components/config-drawer'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { 
  BarChart3, 
  TrendingUp,
  Users,
  Home,
  DollarSign,
  Download,
  RefreshCw,
  PieChart,
  LineChart
} from 'lucide-react'
import { useClients } from '@/features/clients/hooks'
import { useMortgages } from '@/features/mortgages/hooks'
import { usePayments } from '@/features/payments/hooks'

export function Analytics() {
  const [isLoading, setIsLoading] = useState(false)
  const { data: clientsData = [] } = useClients()
  const { data: mortgagesData = [] } = useMortgages()
  const { data: paymentsData = [] } = usePayments()

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  // Calcular KPIs reales
  const totalClients = clientsData.length
  const activeMortgages = mortgagesData.filter((m: any) => 
    m.status !== 'CLOSED' && m.status !== 'DENIED'
  ).length
  const totalLoanAmount = mortgagesData.reduce((sum: number, m: any) => sum + (m.loanAmount || 0), 0)
  const monthlyIncome = paymentsData
    .filter((p: any) => {
      if (!p.createdAt && !p.dueDate) return false
      const date = new Date(p.createdAt || p.dueDate)
      const now = new Date()
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
    })
    .reduce((sum: number, p: any) => sum + (p.amount || 0), 0)


  const handleRefresh = async () => {
    setIsLoading(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      console.log('Datos actualizados')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <Header>
        <Search />
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeToggle />
          <ThemeSwitch />
          <FullscreenToggle />
          <ConfigDrawer />
          <ProfileDropdown />
        </div>
      </Header>

      <Main>
        <div className='mb-6 flex items-center justify-between'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>Análisis y Estadísticas</h1>
            <p className='text-muted-foreground'>
              Análisis detallado de la cartera hipotecaria y tendencias
            </p>
          </div>
          <div className='flex gap-2'>
            <Button variant='outline' onClick={handleRefresh} disabled={isLoading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Actualizar
            </Button>
            <Button variant='outline'>
              <Download className='h-4 w-4 mr-2' />
              Exportar
            </Button>
          </div>
        </div>

        {/* KPIs principales */}
        <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6'>
            <Card>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                <CardTitle className='text-sm font-medium'>
                  Total Clientes
                </CardTitle>
                <Users className='text-muted-foreground h-4 w-4' />
              </CardHeader>
              <CardContent>
                <div className='text-2xl font-bold'>{totalClients}</div>
                <p className='text-muted-foreground text-xs'>
                  Clientes registrados
                </p>
              </CardContent>
            </Card>
          
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Hipotecas Activas
              </CardTitle>
              <Home className='text-muted-foreground h-4 w-4' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>{activeMortgages}</div>
              <p className='text-muted-foreground text-xs'>
                Hipotecas en proceso
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Monto Total
              </CardTitle>
              <DollarSign className='text-muted-foreground h-4 w-4' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>{formatCurrency(totalLoanAmount)}</div>
              <p className='text-muted-foreground text-xs'>
                Total prestado
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Ingresos Mensuales
              </CardTitle>
              <TrendingUp className='text-muted-foreground h-4 w-4' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>{formatCurrency(monthlyIncome)}</div>
              <p className='text-muted-foreground text-xs'>
                Este mes
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Gráficos principales */}
        <div className='grid gap-6 lg:grid-cols-2 mb-6'>
          {/* Gráfico de tendencias */}
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <LineChart className='h-5 w-5' />
                Tendencias Mensuales
              </CardTitle>
              <CardDescription>
                Evolución de hipotecas y clientes en los últimos 12 meses
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className='h-64 flex items-center justify-center bg-muted rounded-lg'>
                <div className='text-center'>
                  <LineChart className='h-12 w-12 mx-auto text-muted-foreground mb-2' />
                  <p className='text-sm text-muted-foreground'>Gráfico de líneas</p>
                  <p className='text-xs text-muted-foreground'>Datos de ejemplo</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Distribución por estado */}
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <PieChart className='h-5 w-5' />
                Estados de Hipotecas
              </CardTitle>
              <CardDescription>
                Distribución actual de hipotecas por estado
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className='h-64 flex items-center justify-center bg-muted rounded-lg'>
                <div className='text-center'>
                  <PieChart className='h-12 w-12 mx-auto text-muted-foreground mb-2' />
                  <p className='text-sm text-muted-foreground'>Gráfico circular</p>
                  <p className='text-xs text-muted-foreground'>Datos de ejemplo</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Análisis detallado */}
        <div className='grid gap-6 lg:grid-cols-3 mb-6'>
          {/* Análisis de rentabilidad */}
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <TrendingUp className='h-5 w-5' />
                Rentabilidad
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='flex justify-between items-center'>
                <span className='text-sm text-muted-foreground'>Hipotecas Aprobadas</span>
                <span className='font-semibold text-green-600'>
                  {mortgagesData.filter((m: any) => m.status === 'APPROVED').length}
                </span>
              </div>
              <div className='flex justify-between items-center'>
                <span className='text-sm text-muted-foreground'>Hipotecas Pendientes</span>
                <span className='font-semibold text-yellow-600'>
                  {mortgagesData.filter((m: any) => m.status === 'PENDING' || m.status === 'UNDER_REVIEW').length}
                </span>
              </div>
              <div className='flex justify-between items-center'>
                <span className='text-sm text-muted-foreground'>Hipotecas Denegadas</span>
                <span className='font-semibold text-red-600'>
                  {mortgagesData.filter((m: any) => m.status === 'DENIED').length}
                </span>
              </div>
              <div className='flex justify-between items-center'>
                <span className='text-sm text-muted-foreground'>Total Hipotecas</span>
                <span className='font-semibold'>{mortgagesData.length}</span>
              </div>
            </CardContent>
          </Card>

          {/* Análisis de clientes */}
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <Users className='h-5 w-5' />
                Análisis de Clientes
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='flex justify-between items-center'>
                <span className='text-sm text-muted-foreground'>Nuevos este mes</span>
                <span className='font-semibold text-blue-600'>
                  {clientsData.filter((c: any) => {
                    if (!c.createdAt) return false
                    const date = new Date(c.createdAt)
                    const now = new Date()
                    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
                  }).length}
                </span>
              </div>
              <div className='flex justify-between items-center'>
                <span className='text-sm text-muted-foreground'>Con Hipotecas</span>
                <span className='font-semibold text-green-600'>
                  {clientsData.filter((c: any) => {
                    return mortgagesData.some((m: any) => m.clientId === c.clientId || m.client?.clientId === c.clientId)
                  }).length}
                </span>
              </div>
              <div className='flex justify-between items-center'>
                <span className='text-sm text-muted-foreground'>Sin Hipotecas</span>
                <span className='font-semibold text-yellow-600'>
                  {clientsData.filter((c: any) => {
                    return !mortgagesData.some((m: any) => m.clientId === c.clientId || m.client?.clientId === c.clientId)
                  }).length}
                </span>
              </div>
              <div className='flex justify-between items-center'>
                <span className='text-sm text-muted-foreground'>Total Clientes</span>
                <span className='font-semibold'>{totalClients}</span>
              </div>
            </CardContent>
          </Card>

          {/* Análisis de pagos */}
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <DollarSign className='h-5 w-5' />
                Análisis de Pagos
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='flex justify-between items-center'>
                <span className='text-sm text-muted-foreground'>Pagos Completados</span>
                <span className='font-semibold text-green-600'>
                  {paymentsData.filter((p: any) => p.status === 'PAID' || p.status === 'COMPLETED').length}
                </span>
              </div>
              <div className='flex justify-between items-center'>
                <span className='text-sm text-muted-foreground'>Pagos Pendientes</span>
                <span className='font-semibold text-yellow-600'>
                  {paymentsData.filter((p: any) => p.status === 'PENDING' || !p.status).length}
                </span>
              </div>
              <div className='flex justify-between items-center'>
                <span className='text-sm text-muted-foreground'>Total Pagos</span>
                <span className='font-semibold'>{paymentsData.length}</span>
              </div>
              <div className='flex justify-between items-center'>
                <span className='text-sm text-muted-foreground'>Monto Promedio</span>
                <span className='font-semibold'>
                  {paymentsData.length > 0 
                    ? formatCurrency(paymentsData.reduce((sum: number, p: any) => sum + (p.amount || 0), 0) / paymentsData.length)
                    : formatCurrency(0)}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabla de rendimiento */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <BarChart3 className='h-5 w-5' />
              Rendimiento por Mes
            </CardTitle>
            <CardDescription>
              Comparativa de rendimiento de los últimos 6 meses
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className='overflow-x-auto'>
              <table className='w-full text-sm'>
                <thead>
                  <tr className='border-b'>
                    <th className='text-left py-2'>Mes</th>
                    <th className='text-right py-2'>Nuevas Hipotecas</th>
                    <th className='text-right py-2'>Ingresos</th>
                    <th className='text-right py-2'>Clientes</th>
                    <th className='text-right py-2'>Crecimiento</th>
                  </tr>
                </thead>
                <tbody>
                  {(() => {
                    // Generar datos reales basados en los datos de la API
                    const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
                                   'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
                    const currentYear = new Date().getFullYear()
                    
                    // Agrupar datos por mes
                    const monthlyData = months.map((monthName, monthIndex) => {
                      const monthMortgages = mortgagesData.filter((m: any) => {
                        if (!m.createdAt) return false
                        const date = new Date(m.createdAt)
                        return date.getFullYear() === currentYear && date.getMonth() === monthIndex
                      })
                      
                      const monthClients = clientsData.filter((c: any) => {
                        if (!c.createdAt) return false
                        const date = new Date(c.createdAt)
                        return date.getFullYear() === currentYear && date.getMonth() === monthIndex
                      })
                      
                      const monthIncome = paymentsData
                        .filter((p: any) => {
                          if (!p.createdAt) return false
                          const date = new Date(p.createdAt)
                          return date.getFullYear() === currentYear && date.getMonth() === monthIndex
                        })
                        .reduce((sum: number, p: any) => sum + (p.amount || 0), 0)
                      
                      return {
                        month: `${monthName} ${currentYear}`,
                        mortgages: monthMortgages.length,
                        income: monthIncome,
                        clients: monthClients.length,
                        growth: monthIndex > 0 ? (monthMortgages.length > 0 ? '+0%' : '0%') : 'N/A'
                      }
                    }).reverse().slice(0, 6) // Últimos 6 meses
                    
                    return monthlyData.length > 0 ? monthlyData : [
                      { month: 'No hay datos', mortgages: 0, income: 0, clients: 0, growth: '0%' }
                    ]
                  })().map((row, index) => (
                    <tr key={index} className='border-b hover:bg-muted/50'>
                      <td className='py-2 font-medium'>{row.month}</td>
                      <td className='text-right py-2'>{row.mortgages}</td>
                      <td className='text-right py-2'>{formatCurrency(row.income)}</td>
                      <td className='text-right py-2'>{row.clients}</td>
                      <td className='text-right py-2'>
                        <span className={`font-medium ${
                          row.growth.startsWith('+') ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {row.growth}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </Main>
    </>
  )
}
