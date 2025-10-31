import { Line, LineChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'

const data = [
  {
    month: 'Ene',
    ingresos: Math.floor(Math.random() * 500000) + 1000000,
  },
  {
    month: 'Feb',
    ingresos: Math.floor(Math.random() * 500000) + 1000000,
  },
  {
    month: 'Mar',
    ingresos: Math.floor(Math.random() * 500000) + 1000000,
  },
  {
    month: 'Abr',
    ingresos: Math.floor(Math.random() * 500000) + 1000000,
  },
  {
    month: 'May',
    ingresos: Math.floor(Math.random() * 500000) + 1000000,
  },
  {
    month: 'Jun',
    ingresos: Math.floor(Math.random() * 500000) + 1000000,
  },
  {
    month: 'Jul',
    ingresos: Math.floor(Math.random() * 500000) + 1000000,
  },
  {
    month: 'Ago',
    ingresos: Math.floor(Math.random() * 500000) + 1000000,
  },
  {
    month: 'Sep',
    ingresos: Math.floor(Math.random() * 500000) + 1000000,
  },
  {
    month: 'Oct',
    ingresos: Math.floor(Math.random() * 500000) + 1000000,
  },
  {
    month: 'Nov',
    ingresos: Math.floor(Math.random() * 500000) + 1000000,
  },
  {
    month: 'Dic',
    ingresos: Math.floor(Math.random() * 500000) + 1000000,
  },
]

export function RevenueChart() {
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
