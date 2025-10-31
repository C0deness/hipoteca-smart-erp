import { Line, LineChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'

const data = [
  {
    semana: 'Sem 1',
    aprobadas: Math.floor(Math.random() * 20) + 10,
    rechazadas: Math.floor(Math.random() * 5) + 2,
  },
  {
    semana: 'Sem 2',
    aprobadas: Math.floor(Math.random() * 20) + 10,
    rechazadas: Math.floor(Math.random() * 5) + 2,
  },
  {
    semana: 'Sem 3',
    aprobadas: Math.floor(Math.random() * 20) + 10,
    rechazadas: Math.floor(Math.random() * 5) + 2,
  },
  {
    semana: 'Sem 4',
    aprobadas: Math.floor(Math.random() * 20) + 10,
    rechazadas: Math.floor(Math.random() * 5) + 2,
  },
  {
    semana: 'Sem 5',
    aprobadas: Math.floor(Math.random() * 20) + 10,
    rechazadas: Math.floor(Math.random() * 5) + 2,
  },
  {
    semana: 'Sem 6',
    aprobadas: Math.floor(Math.random() * 20) + 10,
    rechazadas: Math.floor(Math.random() * 5) + 2,
  },
]

export function PerformanceChart() {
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
