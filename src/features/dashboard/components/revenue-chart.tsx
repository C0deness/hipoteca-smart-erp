import { Line, LineChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { usePayments } from '@/features/payments/hooks'

export function RevenueChart() {
  const { data: payments = [] } = usePayments()

  // Agrupar pagos por mes
  const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
  const currentYear = new Date().getFullYear()
  
  const data = months.map((mes, index) => {
    const monthPayments = payments.filter((p: any) => {
      if (!p.createdAt && !p.dueDate) return false
      const date = new Date(p.createdAt || p.dueDate)
      return date.getFullYear() === currentYear && date.getMonth() === index
    })
    
    const ingresos = monthPayments.reduce((sum: number, p: any) => sum + (p.amount || 0), 0)
    
    return {
      month: mes,
      ingresos,
    }
  })
  return (
    <ResponsiveContainer width='100%' height={300}>
      <LineChart data={data}>
        <XAxis
          dataKey='month'
          stroke='#888888'
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          stroke='#888888'
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M €`}
        />
        <Line
          type='monotone'
          dataKey='ingresos'
          stroke='currentColor'
          className='text-primary'
          strokeWidth={2}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
