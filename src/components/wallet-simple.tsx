import { Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { Wallet } from 'lucide-react'

// Datos de ejemplo para comisiones
const mockCommissions = {
  currentMonth: {
    total: 12540.50,
  }
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function WalletSimple() {
  const { currentMonth } = mockCommissions

  return (
    <Button
      variant="outline"
      size="sm"
      asChild
      className="gap-2"
    >
      <Link to="/analytics">
        <Wallet className="h-4 w-4" />
        <span className="hidden sm:inline">{formatCurrency(currentMonth.total)}</span>
      </Link>
    </Button>
  )
}
