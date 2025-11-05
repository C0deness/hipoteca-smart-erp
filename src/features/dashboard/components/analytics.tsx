import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { AnalyticsChart } from './analytics-chart'
import { MortgageTrendsChart } from './mortgage-trends-chart'
import { PaymentStatusChart } from './payment-status-chart'
import { RevenueChart } from './revenue-chart'

export function Analytics() {
  return (
    <div className='space-y-4'>
      {/* Gráfico de tendencias de hipotecas */}
      <Card>
        <CardHeader>
          <CardTitle>Tendencias de Hipotecas</CardTitle>
          <CardDescription>Evolución mensual de hipotecas y clientes</CardDescription>
        </CardHeader>
        <CardContent className='px-6'>
          <MortgageTrendsChart />
        </CardContent>
      </Card>

      {/* Gráfico de estado de pagos */}
      <Card>
        <CardHeader>
          <CardTitle>Estado de Hipotecas</CardTitle>
          <CardDescription>Distribución por estado de las hipotecas</CardDescription>
        </CardHeader>
        <CardContent className='px-6'>
          <PaymentStatusChart />
        </CardContent>
      </Card>

      {/* Gráfico de ingresos */}
      <Card>
        <CardHeader>
          <CardTitle>Ingresos Mensuales</CardTitle>
          <CardDescription>Evolución de los ingresos por hipotecas</CardDescription>
        </CardHeader>
        <CardContent className='px-6'>
          <RevenueChart />
        </CardContent>
      </Card>
    </div>
  )
}
