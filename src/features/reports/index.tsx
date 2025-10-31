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
import { Label } from '@/components/ui/label'
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { ThemeToggle } from '@/components/theme-toggle'
import { FullscreenToggle } from '@/components/fullscreen-toggle'
import { 
  FileText, 
  Download, 
  Calendar,
  BarChart3,
  PieChart,
  TrendingUp,
  Users,
  Home,
  DollarSign,
  Filter,
  RefreshCw
} from 'lucide-react'
import { generatePDF, exportData } from '@/lib/export-utils'

export function Reports() {
  const [dateFrom, setDateFrom] = useState('2024-01-01')
  const [dateTo, setDateTo] = useState('2024-12-31')
  const [isGenerating, setIsGenerating] = useState(false)

  const handleGenerateReport = async (type: string) => {
    setIsGenerating(true)
    
    try {
      if (type === 'Excel' || type === 'CSV' || type === 'JSON') {
        await exportData('clients', type.toLowerCase() as 'excel' | 'csv', undefined)
      } else {
        await generatePDF(type, { dateFrom, dateTo })
      }
    } catch (error) {
      console.error('Error al generar reporte:', error)
    } finally {
      setIsGenerating(false)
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
        <div className='mb-6'>
          <h1 className='text-2xl font-bold tracking-tight'>Reportes y Análisis</h1>
          <p className='text-muted-foreground'>
            Genera reportes detallados y análisis de tu cartera hipotecaria
          </p>
        </div>

        {/* Filtros de fecha */}
        <Card className='mb-6'>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Filter className='h-5 w-5' />
              Filtros de Fecha
            </CardTitle>
            <CardDescription>
              Selecciona el rango de fechas para generar los reportes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className='flex gap-4 items-end'>
              <div className='flex-1'>
                <Label htmlFor='dateFrom'>Desde</Label>
                <Input
                  id='dateFrom'
                  type='date'
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                />
              </div>
              <div className='flex-1'>
                <Label htmlFor='dateTo'>Hasta</Label>
                <Input
                  id='dateTo'
                  type='date'
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                />
              </div>
              <Button variant='outline'>
                <RefreshCw className='h-4 w-4 mr-2' />
                Actualizar
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Resumen ejecutivo */}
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

        {/* Tipos de reportes */}
        <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-3'>
          {/* Reporte de Clientes */}
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <Users className='h-5 w-5' />
                Reporte de Clientes
              </CardTitle>
              <CardDescription>
                Análisis detallado de la cartera de clientes
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='space-y-2'>
                <h4 className='font-medium'>Incluye:</h4>
                <ul className='text-sm text-muted-foreground space-y-1'>
                  <li>• Lista completa de clientes</li>
                  <li>• Estados y categorización</li>
                  <li>• Historial de interacciones</li>
                  <li>• Segmentación por tipo</li>
                </ul>
              </div>
              <Button 
                className='w-full' 
                onClick={() => handleGenerateReport('Clientes')}
                disabled={isGenerating}
              >
                <FileText className='h-4 w-4 mr-2' />
                {isGenerating ? 'Generando...' : 'Generar PDF'}
              </Button>
            </CardContent>
          </Card>

          {/* Reporte de Hipotecas */}
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <Home className='h-5 w-5' />
                Reporte de Hipotecas
              </CardTitle>
              <CardDescription>
                Análisis de la cartera hipotecaria
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='space-y-2'>
                <h4 className='font-medium'>Incluye:</h4>
                <ul className='text-sm text-muted-foreground space-y-1'>
                  <li>• Estados de hipotecas</li>
                  <li>• Montos y tipos de interés</li>
                  <li>• Análisis de riesgo</li>
                  <li>• Proyecciones de ingresos</li>
                </ul>
              </div>
              <Button 
                className='w-full' 
                onClick={() => handleGenerateReport('Hipotecas')}
                disabled={isGenerating}
              >
                <FileText className='h-4 w-4 mr-2' />
                {isGenerating ? 'Generando...' : 'Generar PDF'}
              </Button>
            </CardContent>
          </Card>

          {/* Reporte Financiero */}
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <BarChart3 className='h-5 w-5' />
                Reporte Financiero
              </CardTitle>
              <CardDescription>
                Análisis de ingresos y rentabilidad
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='space-y-2'>
                <h4 className='font-medium'>Incluye:</h4>
                <ul className='text-sm text-muted-foreground space-y-1'>
                  <li>• Flujo de caja mensual</li>
                  <li>• Análisis de rentabilidad</li>
                  <li>• Proyecciones futuras</li>
                  <li>• Comparativas históricas</li>
                </ul>
              </div>
              <Button 
                className='w-full' 
                onClick={() => handleGenerateReport('Financiero')}
                disabled={isGenerating}
              >
                <FileText className='h-4 w-4 mr-2' />
                {isGenerating ? 'Generando...' : 'Generar PDF'}
              </Button>
            </CardContent>
          </Card>

          {/* Reporte de Pagos */}
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <DollarSign className='h-5 w-5' />
                Reporte de Pagos
              </CardTitle>
              <CardDescription>
                Análisis de cobros y morosidad
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='space-y-2'>
                <h4 className='font-medium'>Incluye:</h4>
                <ul className='text-sm text-muted-foreground space-y-1'>
                  <li>• Estado de pagos</li>
                  <li>• Análisis de morosidad</li>
                  <li>• Métodos de pago</li>
                  <li>• Proyecciones de cobro</li>
                </ul>
              </div>
              <Button 
                className='w-full' 
                onClick={() => handleGenerateReport('Pagos')}
                disabled={isGenerating}
              >
                <FileText className='h-4 w-4 mr-2' />
                {isGenerating ? 'Generando...' : 'Generar PDF'}
              </Button>
            </CardContent>
          </Card>

          {/* Reporte de Documentos */}
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <FileText className='h-5 w-5' />
                Reporte de Documentos
              </CardTitle>
              <CardDescription>
                Estado de documentación
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='space-y-2'>
                <h4 className='font-medium'>Incluye:</h4>
                <ul className='text-sm text-muted-foreground space-y-1'>
                  <li>• Documentos pendientes</li>
                  <li>• Tipos de documentos</li>
                  <li>• Estados de validación</li>
                  <li>• Alertas de vencimiento</li>
                </ul>
              </div>
              <Button 
                className='w-full' 
                onClick={() => handleGenerateReport('Documentos')}
                disabled={isGenerating}
              >
                <FileText className='h-4 w-4 mr-2' />
                {isGenerating ? 'Generando...' : 'Generar PDF'}
              </Button>
            </CardContent>
          </Card>

          {/* Reporte Ejecutivo */}
          <Card className='md:col-span-2 lg:col-span-1'>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <TrendingUp className='h-5 w-5' />
                Reporte Ejecutivo
              </CardTitle>
              <CardDescription>
                Resumen ejecutivo completo
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='space-y-2'>
                <h4 className='font-medium'>Incluye:</h4>
                <ul className='text-sm text-muted-foreground space-y-1'>
                  <li>• KPIs principales</li>
                  <li>• Gráficos y tendencias</li>
                  <li>• Análisis comparativo</li>
                  <li>• Recomendaciones</li>
                </ul>
              </div>
              <Button 
                className='w-full' 
                onClick={() => handleGenerateReport('Ejecutivo')}
                disabled={isGenerating}
              >
                <FileText className='h-4 w-4 mr-2' />
                {isGenerating ? 'Generando...' : 'Generar PDF'}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Exportación masiva */}
        <Card className='mt-6'>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Download className='h-5 w-5' />
              Exportación Masiva
            </CardTitle>
            <CardDescription>
              Exporta todos los datos en diferentes formatos
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className='flex gap-4 flex-wrap'>
              <Button variant='outline' onClick={() => handleGenerateReport('Excel')}>
                <FileText className='h-4 w-4 mr-2' />
                Exportar a Excel
              </Button>
              <Button variant='outline' onClick={() => handleGenerateReport('CSV')}>
                <FileText className='h-4 w-4 mr-2' />
                Exportar a CSV
              </Button>
              <Button variant='outline' onClick={() => handleGenerateReport('JSON')}>
                <FileText className='h-4 w-4 mr-2' />
                Exportar a JSON
              </Button>
            </div>
          </CardContent>
        </Card>
      </Main>
    </>
  )
}
