import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'

const data = [
  {
    month: 'Ene',
    hipotecas: Math.floor(Math.random() * 50) + 20,
    clientes: Math.floor(Math.random() * 40) + 15,
  },
  {
    month: 'Feb',
    hipotecas: Math.floor(Math.random() * 50) + 20,
    clientes: Math.floor(Math.random() * 40) + 15,
  },
  {
    month: 'Mar',
    hipotecas: Math.floor(Math.random() * 50) + 20,
    clientes: Math.floor(Math.random() * 40) + 15,
  },
  {
    month: 'Abr',
    hipotecas: Math.floor(Math.random() * 50) + 20,
    clientes: Math.floor(Math.random() * 40) + 15,
  },
  {
    month: 'May',
    hipotecas: Math.floor(Math.random() * 50) + 20,
    clientes: Math.floor(Math.random() * 40) + 15,
  },
  {
    month: 'Jun',
    hipotecas: Math.floor(Math.random() * 50) + 20,
    clientes: Math.floor(Math.random() * 40) + 15,
  },
  {
    month: 'Jul',
    hipotecas: Math.floor(Math.random() * 50) + 20,
    clientes: Math.floor(Math.random() * 40) + 15,
  },
  {
    month: 'Ago',
    hipotecas: Math.floor(Math.random() * 50) + 20,
    clientes: Math.floor(Math.random() * 40) + 15,
  },
  {
    month: 'Sep',
    hipotecas: Math.floor(Math.random() * 50) + 20,
    clientes: Math.floor(Math.random() * 40) + 15,
  },
  {
    month: 'Oct',
    hipotecas: Math.floor(Math.random() * 50) + 20,
    clientes: Math.floor(Math.random() * 40) + 15,
  },
  {
    month: 'Nov',
    hipotecas: Math.floor(Math.random() * 50) + 20,
    clientes: Math.floor(Math.random() * 40) + 15,
  },
  {
    month: 'Dic',
    hipotecas: Math.floor(Math.random() * 50) + 20,
    clientes: Math.floor(Math.random() * 40) + 15,
  },
]

export function MortgageTrendsChart() {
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
