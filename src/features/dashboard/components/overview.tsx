import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { useMortgages } from '@/features/mortgages/hooks'

export function Overview() {
  const { data: mortgages = [] } = useMortgages()

  // Agrupar hipotecas por mes del año actual
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const currentYear = new Date().getFullYear()
  
  const data = months.map((name, index) => {
    const monthMortgages = mortgages.filter((m: any) => {
      if (!m.createdAt) return false
      const date = new Date(m.createdAt)
      return date.getFullYear() === currentYear && date.getMonth() === index
    })
    
    // Sumar el monto total de las hipotecas del mes
    const total = monthMortgages.reduce((sum: number, m: any) => sum + (m.loanAmount || 0), 0)
    
    return {
      name,
      total: total / 1000, // Convertir a miles para el gráfico
    }
  })
  return (
    <ResponsiveContainer width='100%' height={350}>
      <BarChart data={data}>
        <XAxis
          dataKey='name'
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
          tickFormatter={(value) => `$${value}`}
        />
        <Bar
          dataKey='total'
          fill='currentColor'
          radius={[4, 4, 0, 0]}
          className='fill-primary'
        />
      </BarChart>
    </ResponsiveContainer>
  )
}
