import { Line, LineChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { useMortgages } from '@/features/mortgages/hooks'

export function PerformanceChart() {
  const { data: mortgages = [] } = useMortgages()

  // Obtener las últimas 6 semanas
  const weeks: Array<{ semana: string; aprobadas: number; rechazadas: number }> = []
  const today = new Date()
  
  for (let i = 5; i >= 0; i--) {
    const weekStart = new Date(today)
    weekStart.setDate(today.getDate() - (i * 7))
    weekStart.setHours(0, 0, 0, 0)
    
    const weekEnd = new Date(weekStart)
    weekEnd.setDate(weekStart.getDate() + 6)
    weekEnd.setHours(23, 59, 59, 999)
    
    const weekMortgages = mortgages.filter((m: any) => {
      if (!m.createdAt) return false
      const date = new Date(m.createdAt)
      return date >= weekStart && date <= weekEnd
    })
    
    const aprobadas = weekMortgages.filter((m: any) => m.status === 'APPROVED' || m.status === 'SIGNED' || m.status === 'CLOSED').length
    const rechazadas = weekMortgages.filter((m: any) => m.status === 'DENIED').length
    
    weeks.push({
      semana: `Sem ${6 - i}`,
      aprobadas,
      rechazadas,
    })
  }

  const data = weeks
  return (
    <ResponsiveContainer width='100%' height={300}>
      <LineChart data={data}>
        <XAxis
          dataKey='semana'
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
        />
        <Line
          type='monotone'
          dataKey='aprobadas'
          stroke='currentColor'
          className='text-primary'
          strokeWidth={2}
        />
        <Line
          type='monotone'
          dataKey='rechazadas'
          stroke='currentColor'
          className='text-destructive'
          strokeWidth={2}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
