import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useMortgages } from '@/features/mortgages/hooks'
import { useClients } from '@/features/clients/hooks'

export function RecentSales() {
  const { data: mortgages = [] } = useMortgages()
  const { data: clients = [] } = useClients()

  // Obtener las últimas 5 hipotecas con información del cliente
  const recentMortgages = mortgages
    .slice()
    .sort((a: any, b: any) => {
      const dateA = new Date(a.createdAt || 0).getTime()
      const dateB = new Date(b.createdAt || 0).getTime()
      return dateB - dateA
    })
    .slice(0, 5)
    .map((mortgage: any) => {
      const client = clients.find((c: any) => c.id === mortgage.clientId)
      return {
        ...mortgage,
        client,
      }
    })

  if (recentMortgages.length === 0) {
    return (
      <div className='text-center text-muted-foreground py-8'>
        <p className='text-sm'>No hay actividades recientes</p>
      </div>
    )
  }

  return (
    <div className='space-y-8'>
      {recentMortgages.map((item: any) => {
        const client = item.client
        if (!client) return null
        
        const initials = client.name
          ?.split(' ')
          .map((n: string) => n[0])
          .join('')
          .toUpperCase()
          .slice(0, 2) || '??'
        
        return (
          <div key={item.id} className='flex items-center gap-4'>
            <Avatar className='h-9 w-9'>
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <div className='flex flex-1 flex-wrap items-center justify-between'>
              <div className='space-y-1'>
                <p className='text-sm leading-none font-medium'>{client.name || 'Cliente desconocido'}</p>
                <p className='text-muted-foreground text-sm'>
                  {client.email || 'Sin email'}
                </p>
              </div>
              <div className='font-medium'>
                {item.loanAmount 
                  ? `+${item.loanAmount.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`
                  : 'N/A'}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
