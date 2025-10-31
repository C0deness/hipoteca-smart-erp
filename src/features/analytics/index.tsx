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

export function Analytics() {
  const [isLoading, setIsLoading] = useState(false)

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }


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
                <div className='text-2xl font-bold'>1,234</div>
                <p className='text-muted-foreground text-xs'>
                  +12% desde el mes pasado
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
              <div className='text-2xl font-bold'>856</div>
              <p className='text-muted-foreground text-xs'>
                +8% desde el mes pasado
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
              <div className='text-2xl font-bold'>{formatCurrency(45000000)}</div>
              <p className='text-muted-foreground text-xs'>
                +15% desde el mes pasado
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
              <div className='text-2xl font-bold'>{formatCurrency(2100000)}</div>
              <p className='text-muted-foreground text-xs'>
                +22% desde el mes pasado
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
                <span className='text-sm text-muted-foreground'>ROI Promedio</span>
                <span className='font-semibold text-green-600'>12.5%</span>
              </div>
              <div className='flex justify-between items-center'>
                <span className='text-sm text-muted-foreground'>Margen Bruto</span>
                <span className='font-semibold text-green-600'>8.2%</span>
              </div>
              <div className='flex justify-between items-center'>
                <span className='text-sm text-muted-foreground'>Tasa de Morosidad</span>
                <span className='font-semibold text-red-600'>2.1%</span>
              </div>
              <div className='flex justify-between items-center'>
                <span className='text-sm text-muted-foreground'>Tiempo Promedio</span>
                <span className='font-semibold'>45 días</span>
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
                <span className='font-semibold text-blue-600'>+45</span>
              </div>
              <div className='flex justify-between items-center'>
                <span className='text-sm text-muted-foreground'>Tasa de retención</span>
                <span className='font-semibold text-green-600'>94.2%</span>
              </div>
              <div className='flex justify-between items-center'>
                <span className='text-sm text-muted-foreground'>Satisfacción</span>
                <span className='font-semibold text-green-600'>4.7/5</span>
              </div>
              <div className='flex justify-between items-center'>
                <span className='text-sm text-muted-foreground'>Edad promedio</span>
                <span className='font-semibold'>38 años</span>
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
                <span className='text-sm text-muted-foreground'>Pagos a tiempo</span>
                <span className='font-semibold text-green-600'>96.8%</span>
              </div>
              <div className='flex justify-between items-center'>
                <span className='text-sm text-muted-foreground'>Pagos vencidos</span>
                <span className='font-semibold text-red-600'>3.2%</span>
              </div>
              <div className='flex justify-between items-center'>
                <span className='text-sm text-muted-foreground'>Cuota promedio</span>
                <span className='font-semibold'>{formatCurrency(850)}</span>
              </div>
              <div className='flex justify-between items-center'>
                <span className='text-sm text-muted-foreground'>Recuperación</span>
                <span className='font-semibold text-green-600'>89.5%</span>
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
                  {[
                    { month: 'Enero 2024', mortgages: 45, income: 2100000, clients: 38, growth: '+12%' },
                    { month: 'Diciembre 2023', mortgages: 42, income: 1950000, clients: 35, growth: '+8%' },
                    { month: 'Noviembre 2023', mortgages: 38, income: 1820000, clients: 32, growth: '+5%' },
                    { month: 'Octubre 2023', mortgages: 41, income: 1980000, clients: 36, growth: '+15%' },
                    { month: 'Septiembre 2023', mortgages: 35, income: 1750000, clients: 29, growth: '+3%' },
                    { month: 'Agosto 2023', mortgages: 33, income: 1680000, clients: 28, growth: '+1%' },
                  ].map((row, index) => (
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
