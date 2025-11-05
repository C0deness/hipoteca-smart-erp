import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { useMortgages } from '@/features/mortgages/hooks'

export function PaymentStatusChart() {
  const { data: mortgagesData = [] } = useMortgages()

  const data = [
    {
      status: 'Aprobadas',
      cantidad: mortgagesData.filter((m: any) => m.status === 'APPROVED').length,
    },
    {
      status: 'Pendientes',
      cantidad: mortgagesData.filter((m: any) => m.status === 'PENDING').length,
    },
    {
      status: 'En Revisión',
      cantidad: mortgagesData.filter((m: any) => m.status === 'UNDER_REVIEW').length,
    },
    {
      status: 'Denegadas',
      cantidad: mortgagesData.filter((m: any) => m.status === 'DENIED').length,
    },
    {
      status: 'Cerradas',
      cantidad: mortgagesData.filter((m: any) => m.status === 'CLOSED').length,
    },
  ]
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
