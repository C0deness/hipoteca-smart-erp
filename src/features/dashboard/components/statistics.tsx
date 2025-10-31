import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { StatisticsChart } from './statistics-chart'
import { PerformanceChart } from './performance-chart'
import { RevenueChart } from './revenue-chart'

export function Statistics() {
  return (
    <div className='space-y-4'>
      {/* Gráfico de estadísticas mensuales */}
      <Card>
        <CardHeader>
          <CardTitle>Estadísticas Mensuales</CardTitle>
          <CardDescription>Hipotecas procesadas por mes</CardDescription>
        </CardHeader>
        <CardContent className='px-6'>
          <StatisticsChart />
        </CardContent>
      </Card>

      {/* Gráfico de rendimiento semanal */}
      <Card>
        <CardHeader>
          <CardTitle>Rendimiento Semanal</CardTitle>
          <CardDescription>Aprobadas vs Rechazadas por semana</CardDescription>
        </CardHeader>
        <CardContent className='px-6'>
          <PerformanceChart />
        </CardContent>
      </Card>

      {/* Gráfico de ingresos */}
      <Card>
        <CardHeader>
          <CardTitle>Evolución de Ingresos</CardTitle>
          <CardDescription>Tendencia de ingresos mensuales</CardDescription>
        </CardHeader>
        <CardContent className='px-6'>
          <RevenueChart />
        </CardContent>
      </Card>
    </div>
  )
}
