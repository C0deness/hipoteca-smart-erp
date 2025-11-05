import { type ColumnDef } from '@tanstack/react-table'
import { Badge } from '@/components/ui/badge'
import { DataTableColumnHeader } from '@/components/data-table'
import { type Mortgage } from '@/types/hipoteca'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Edit, Eye, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

const statusOptions = [
  { value: 'UNDER_REVIEW', label: 'En Estudio', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'APPROVED', label: 'Aprobada', color: 'bg-green-100 text-green-800' },
  { value: 'SIGNED', label: 'Firmada', color: 'bg-blue-100 text-blue-800' },
  { value: 'CLOSED', label: 'Cobrada', color: 'bg-gray-100 text-gray-800' },
  { value: 'DENIED', label: 'Denegada', color: 'bg-red-100 text-red-800' },
  { value: 'PENDING', label: 'Pendiente', color: 'bg-gray-100 text-gray-800' },
]

type MortgagesColumnsProps = {
  onEdit?: (mortgage: Mortgage) => void
  onView?: (mortgage: Mortgage) => void
  onDelete?: (mortgageId: string) => void
  onStatusChange?: (mortgageId: string, newStatus: Mortgage['status']) => void
}

export const createMortgagesColumns = ({
  onEdit,
  onView,
  onDelete,
  onStatusChange,
}: MortgagesColumnsProps): ColumnDef<Mortgage>[] => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  return [
    {
      accessorKey: 'client',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Titular' />
      ),
      cell: ({ row }) => {
        const mortgage = row.original
        const client = mortgage.client
        const fullName = `${client.firstName} ${client.lastName}`.trim()
        
        return (
          <div className='flex items-center gap-3'>
            <Avatar className='h-8 w-8'>
              <AvatarImage
                src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${client.firstName}`}
              />
              <AvatarFallback>
                {client.firstName.charAt(0)}
                {client.lastName.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div className='flex flex-col'>
              <div className='font-medium text-sm'>{fullName || 'Cliente sin nombre'}</div>
              <div className='text-xs text-muted-foreground'>
                ID: {client.clientId}
              </div>
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: 'amount',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Importe' />
      ),
      cell: ({ row }) => {
        return (
          <div className='font-medium'>{formatCurrency(row.getValue('amount'))}</div>
        )
      },
    },
    {
      accessorKey: 'interestRate',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Tipo de Interés' />
      ),
      cell: ({ row }) => {
        return <div className='text-sm'>{row.getValue('interestRate')}%</div>
      },
    },
    {
      accessorKey: 'termMonths',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Plazo' />
      ),
      cell: ({ row }) => {
        const months = row.getValue('termMonths') as number
        const years = Math.floor(months / 12)
        const remainingMonths = months % 12
        
        return (
          <div className='text-sm'>
            {years > 0 && `${years} año${years > 1 ? 's' : ''} `}
            {remainingMonths > 0 && `${remainingMonths} mes${remainingMonths > 1 ? 'es' : ''}`}
            {years === 0 && remainingMonths === 0 && '0 meses'}
          </div>
        )
      },
    },
    {
      accessorKey: 'monthlyPayment',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Cuota Mensual' />
      ),
      cell: ({ row }) => {
        const payment = row.getValue('monthlyPayment') as number
        return <div className='text-sm'>{formatCurrency(payment)}</div>
      },
    },
    {
      accessorKey: 'status',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Estado' />
      ),
      cell: ({ row }) => {
        const mortgage = row.original
        const status = mortgage.status
        const statusOption = statusOptions.find((opt) => opt.value === status)
        
        return (
          <Select
            value={status}
            onValueChange={(newStatus) => {
              if (onStatusChange) {
                onStatusChange(mortgage.id, newStatus as Mortgage['status'])
              }
            }}
          >
            <SelectTrigger className='w-[140px] border-none shadow-none hover:bg-muted/50'>
              <SelectValue>
                <Badge className={statusOption?.color || 'bg-gray-100 text-gray-800'}>
                  {statusOption?.label || status}
                </Badge>
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  <Badge className={option.color}>{option.label}</Badge>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )
      },
    },
    {
      id: 'actions',
      header: 'Acciones',
      cell: ({ row }) => {
        const mortgage = row.original
        
        return (
          <div className='flex items-center gap-1'>
            {onView && (
              <Button
                variant='ghost'
                size='sm'
                onClick={() => onView(mortgage)}
              >
                <Eye className='h-4 w-4' />
              </Button>
            )}
            {onEdit && (
              <Button
                variant='ghost'
                size='sm'
                onClick={() => onEdit(mortgage)}
              >
                <Edit className='h-4 w-4' />
              </Button>
            )}
            {onDelete && (
              <Button
                variant='ghost'
                size='sm'
                onClick={() => onDelete(mortgage.id)}
              >
                <Trash2 className='h-4 w-4' />
              </Button>
            )}
          </div>
        )
      },
    },
  ]
}

