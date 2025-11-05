import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { useMortgages } from '@/features/mortgages/hooks'
import { useClients } from '@/features/clients/hooks'

export function MortgageTrendsChart() {
  const { data: mortgagesData = [] } = useMortgages()
  const { data: clientsData = [] } = useClients()

  const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
  const currentYear = new Date().getFullYear()

  const data = months.map((mes, index) => {
    const monthMortgages = mortgagesData.filter((m: any) => {
      if (!m.createdAt) return false
      const date = new Date(m.createdAt)
      return date.getFullYear() === currentYear && date.getMonth() === index
    })
    
    const monthClients = clientsData.filter((c: any) => {
      if (!c.createdAt) return false
      const date = new Date(c.createdAt)
      return date.getFullYear() === currentYear && date.getMonth() === index
    })
    
    return {
      month: mes,
      hipotecas: monthMortgages.length,
      clientes: monthClients.length,
    }
  })
  return (
    <ResponsiveContainer width='100%' height={300}>
      <AreaChart data={data}>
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
        />
        <Area
          type='monotone'
          dataKey='hipotecas'
          stroke='currentColor'
          className='text-primary'
          fill='currentColor'
          fillOpacity={0.15}
        />
        <Area
          type='monotone'
          dataKey='clientes'
          stroke='currentColor'
          className='text-muted-foreground'
          fill='currentColor'
          fillOpacity={0.1}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
