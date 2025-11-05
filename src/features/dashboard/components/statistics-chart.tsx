import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { useMortgages } from '@/features/mortgages/hooks'

export function StatisticsChart() {
  const { data: mortgages = [] } = useMortgages()

  // Agrupar hipotecas por mes
  const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
  const currentYear = new Date().getFullYear()
  
  const data = months.map((mes, index) => {
    const monthMortgages = mortgages.filter((m: any) => {
      if (!m.createdAt) return false
      const date = new Date(m.createdAt)
      return date.getFullYear() === currentYear && date.getMonth() === index
    })
    
    return {
      mes,
      hipotecas: monthMortgages.length,
    }
  })

  return (
    <ResponsiveContainer width='100%' height={300}>
      <BarChart data={data}>
        <XAxis
          dataKey='mes'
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
        <Bar
          dataKey='hipotecas'
          fill='currentColor'
          radius={[4, 4, 0, 0]}
          className='fill-primary'
        />
      </BarChart>
    </ResponsiveContainer>
  )
}
