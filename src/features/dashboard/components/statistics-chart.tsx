import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'

const data = [
  {
    mes: 'Ene',
    hipotecas: Math.floor(Math.random() * 40) + 20,
    clientes: Math.floor(Math.random() * 35) + 15,
    ingresos: Math.floor(Math.random() * 200000) + 800000,
  },
  {
    mes: 'Feb',
    hipotecas: Math.floor(Math.random() * 40) + 20,
    clientes: Math.floor(Math.random() * 35) + 15,
    ingresos: Math.floor(Math.random() * 200000) + 800000,
  },
  {
    mes: 'Mar',
    hipotecas: Math.floor(Math.random() * 40) + 20,
    clientes: Math.floor(Math.random() * 35) + 15,
    ingresos: Math.floor(Math.random() * 200000) + 800000,
  },
  {
    mes: 'Abr',
    hipotecas: Math.floor(Math.random() * 40) + 20,
    clientes: Math.floor(Math.random() * 35) + 15,
    ingresos: Math.floor(Math.random() * 200000) + 800000,
  },
  {
    mes: 'May',
    hipotecas: Math.floor(Math.random() * 40) + 20,
    clientes: Math.floor(Math.random() * 35) + 15,
    ingresos: Math.floor(Math.random() * 200000) + 800000,
  },
  {
    mes: 'Jun',
    hipotecas: Math.floor(Math.random() * 40) + 20,
    clientes: Math.floor(Math.random() * 35) + 15,
    ingresos: Math.floor(Math.random() * 200000) + 800000,
  },
]

export function StatisticsChart() {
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
