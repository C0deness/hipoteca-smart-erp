import { Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { Wallet } from 'lucide-react'
import { usePayments } from '@/features/payments/hooks'

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function WalletSimple() {
  // Obtener datos reales de la API
  const { data: paymentsData = [] } = usePayments()
  const total = paymentsData.reduce((sum: number, p: any) => sum + (p.amount || 0), 0)

  return (
    <Button
      variant="outline"
      size="sm"
      asChild
      className="gap-2"
    >
      <Link to="/analytics">
        <Wallet className="h-4 w-4" />
        <span className="hidden sm:inline">{formatCurrency(total)}</span>
      </Link>
    </Button>
  )
}
