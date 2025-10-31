import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { UnifiedHeader } from '@/components/layout/unified-header'
import { Main } from '@/components/layout/main'
import { Analytics } from './components/analytics'
import { Overview } from './components/overview'
import { RecentSales } from './components/recent-sales'
import { Statistics } from './components/statistics'
import { 
  Users, 
  Home, 
  DollarSign, 
  TrendingUp,
  FileText,
  CheckCircle,
  Clock,
  AlertCircle
} from 'lucide-react'
import { useAnalyticsStats } from '@/features/analytics/hooks'
import { useClients } from '@/features/clients/hooks'
import { usePayments } from '@/features/payments/hooks'
import { exportData } from '@/lib/export-utils'

export function Dashboard() {
  const { data: stats } = useAnalyticsStats()
  const { data: clientsData = [] } = useClients()
  const { data: paymentsData } = usePayments()
  return (
    <>
      {/* ===== Top Heading ===== */}
      <UnifiedHeader />

      {/* ===== Main ===== */}
      <Main>
        <div className='mb-2 flex items-center justify-between space-y-2'>
          <h1 className='text-2xl font-bold tracking-tight'>Hipoteca Smart ERP</h1>
          <div className='flex items-center space-x-2'>
            <Button variant="outline" onClick={() => exportData('clients', 'csv')}>Exportar Datos</Button>
          </div>
        </div>
        
        <Tabs
          orientation='vertical'
          defaultValue='overview'
          className='space-y-4'
        >
          <div className='w-full overflow-x-auto pb-2'>
            <TabsList>
              <TabsTrigger value='overview'>Resumen</TabsTrigger>
              <TabsTrigger value='analytics'>Análisis</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value='overview' className='space-y-4'>
            <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
              <Card>
                <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                  <CardTitle className='text-sm font-medium'>
                    Total Clientes
                  </CardTitle>
                  <Users className='text-muted-foreground h-4 w-4' />
                </CardHeader>
                <CardContent>
                  <div className='text-2xl font-bold'>{(stats as any)?.totalClients || clientsData?.length || 0}</div>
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
                  <div className='text-2xl font-bold'>{(stats as any)?.totalMortgages || 0}</div>
                  <p className='text-muted-foreground text-xs'>
                    Hipotecas totales
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                  <CardTitle className='text-sm font-medium'>
                    Monto Total Prestado
                  </CardTitle>
                  <DollarSign className='text-muted-foreground h-4 w-4' />
                </CardHeader>
                <CardContent>
                  <div className='text-2xl font-bold'>45,2M €</div>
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
                  <div className='text-2xl font-bold'>2,1M €</div>
                  <p className='text-muted-foreground text-xs'>
                    +22% desde el mes pasado
                  </p>
                </CardContent>
              </Card>
            </div>
            <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
              <Card>
                <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                  <CardTitle className='text-sm font-medium'>
                    Pendientes de Revisión
                  </CardTitle>
                  <Clock className='text-muted-foreground h-4 w-4' />
                </CardHeader>
                <CardContent>
                  <div className='text-2xl font-bold'>23</div>
                  <p className='text-muted-foreground text-xs'>
                    Requieren atención
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                  <CardTitle className='text-sm font-medium'>
                    Aprobadas Este Mes
                  </CardTitle>
                  <CheckCircle className='text-muted-foreground h-4 w-4' />
                </CardHeader>
                <CardContent>
                  <div className='text-2xl font-bold'>45</div>
                  <p className='text-muted-foreground text-xs'>
                    +18% desde el mes pasado
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                  <CardTitle className='text-sm font-medium'>
                    Documentos Pendientes
                  </CardTitle>
                  <FileText className='text-muted-foreground h-4 w-4' />
                </CardHeader>
                <CardContent>
                  <div className='text-2xl font-bold'>67</div>
                  <p className='text-muted-foreground text-xs'>
                    Por procesar
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                  <CardTitle className='text-sm font-medium'>
                    Pagos Vencidos
                  </CardTitle>
                  <AlertCircle className='text-muted-foreground h-4 w-4' />
                </CardHeader>
                <CardContent>
                  <div className='text-2xl font-bold'>12</div>
                  <p className='text-muted-foreground text-xs'>
                    Requieren seguimiento
                  </p>
                </CardContent>
              </Card>
            </div>
            <div className='grid grid-cols-1 gap-4 lg:grid-cols-7'>
              <Card className='col-span-1 lg:col-span-4'>
                <CardHeader>
                  <CardTitle>Análisis de Hipotecas</CardTitle>
                  <CardDescription>
                    Tendencias y estadísticas de préstamos hipotecarios
                  </CardDescription>
                </CardHeader>
                <CardContent className='ps-2'>
                  <Overview />
                </CardContent>
              </Card>
              <Card className='col-span-1 lg:col-span-3'>
                <CardHeader>
                  <CardTitle>Actividades Recientes</CardTitle>
                  <CardDescription>
                    Últimas 45 hipotecas procesadas este mes.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <RecentSales />
                </CardContent>
              </Card>
            </div>
            
            {/* Estadísticas Mensuales */}
            <div className='space-y-4'>
              <div>
                <h2 className='text-xl font-semibold tracking-tight mb-4'>Estadísticas</h2>
              </div>
              <Statistics />
            </div>
          </TabsContent>
          <TabsContent value='analytics' className='space-y-4'>
            <Analytics />
          </TabsContent>
        </Tabs>
      </Main>
    </>
  )
}
