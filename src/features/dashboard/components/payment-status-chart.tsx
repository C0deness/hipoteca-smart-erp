import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'

const data = [
  {
    status: 'Aprobadas',
    cantidad: Math.floor(Math.random() * 30) + 20,
  },
  {
    status: 'Pendientes',
    cantidad: Math.floor(Math.random() * 20) + 10,
  },
  {
    status: 'En Revisión',
    cantidad: Math.floor(Math.random() * 15) + 5,
  },
  {
    status: 'Rechazadas',
    cantidad: Math.floor(Math.random() * 10) + 2,
  },
  {
    status: 'Cerradas',
    cantidad: Math.floor(Math.random() * 25) + 15,
  },
]

export function PaymentStatusChart() {
  return (
    <ResponsiveContainer width='100%' height={300}>
      <BarChart data={data}>
        <XAxis
          dataKey='status'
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
          dataKey='cantidad'
          fill='currentColor'
          radius={[4, 4, 0, 0]}
          className='fill-primary'
        />
      </BarChart>
    </ResponsiveContainer>
  )
}
