import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { exportData } from '@/lib/export-utils'
import { 
  Download,
  FileText,
  Calculator
} from 'lucide-react'

interface AmortizationEntry {
  month: number
  payment: number
  principal: number
  interest: number
  balance: number
}

export function AmortizationTable() {
  const [principal, setPrincipal] = useState(150000)
  const [interestRate, setInterestRate] = useState(3.5)
  const [termYears, setTermYears] = useState(30)
  const [amortizationSchedule, setAmortizationSchedule] = useState<AmortizationEntry[]>([])
  const [showAll, setShowAll] = useState(false)

  // Calcular tabla de amortización
  useEffect(() => {
    const termMonths = termYears * 12
    const monthlyRate = interestRate / 100 / 12
    const schedule: AmortizationEntry[] = []
    
    if (monthlyRate === 0) {
      // Sin interés
      const monthlyPayment = principal / termMonths
      let balance = principal
      
      for (let month = 1; month <= termMonths; month++) {
        const principalPayment = monthlyPayment
        balance -= principalPayment
        
        schedule.push({
          month,
          payment: monthlyPayment,
          principal: principalPayment,
          interest: 0,
          balance: Math.max(0, balance)
        })
      }
    } else {
      // Con interés
      const monthlyPayment = principal * (monthlyRate * Math.pow(1 + monthlyRate, termMonths)) / 
                            (Math.pow(1 + monthlyRate, termMonths) - 1)
      let balance = principal
      
      for (let month = 1; month <= termMonths; month++) {
        const interestPayment = balance * monthlyRate
        const principalPayment = monthlyPayment - interestPayment
        balance -= principalPayment
        
        schedule.push({
          month,
          payment: monthlyPayment,
          principal: principalPayment,
          interest: interestPayment,
          balance: Math.max(0, balance)
        })
      }
    }
    
    setAmortizationSchedule(schedule)
  }, [principal, interestRate, termYears])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)
  }

  const displayedSchedule = showAll ? amortizationSchedule : amortizationSchedule.slice(0, 12)

  const totalInterest = amortizationSchedule.reduce((sum, entry) => sum + entry.interest, 0)
  const totalPrincipal = amortizationSchedule.reduce((sum, entry) => sum + entry.principal, 0)

  return (
    <div className='space-y-6'>
      {/* Controles */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Calculator className='h-5 w-5' />
            Parámetros del Préstamo
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
            <div className='space-y-2'>
              <Label htmlFor='principal'>Capital (€)</Label>
              <Input
                id='principal'
                type='number'
                value={principal}
                onChange={(e) => setPrincipal(Number(e.target.value))}
              />
            </div>
            <div className='space-y-2'>
              <Label htmlFor='interestRate'>Tipo de Interés (%)</Label>
              <Input
                id='interestRate'
                type='number'
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                step={0.1}
              />
            </div>
            <div className='space-y-2'>
              <Label htmlFor='termYears'>Plazo (años)</Label>
              <Input
                id='termYears'
                type='number'
                value={termYears}
                onChange={(e) => setTermYears(Number(e.target.value))}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Resumen */}
      <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
        <Card>
          <CardContent className='pt-6'>
            <div className='text-center'>
              <div className='text-2xl font-bold text-primary'>
                {formatCurrency(amortizationSchedule[0]?.payment || 0)}
              </div>
              <div className='text-sm text-muted-foreground'>
                Cuota Mensual
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className='pt-6'>
            <div className='text-center'>
              <div className='text-2xl font-bold text-primary'>
                {formatCurrency(totalInterest)}
              </div>
              <div className='text-sm text-muted-foreground'>
                Intereses Totales
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className='pt-6'>
            <div className='text-center'>
              <div className='text-2xl font-bold text-primary'>
                {formatCurrency(totalPrincipal + totalInterest)}
              </div>
              <div className='text-sm text-muted-foreground'>
                Total a Pagar
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabla de amortización */}
      <Card>
        <CardHeader>
          <div className='flex items-center justify-between'>
            <CardTitle className='flex items-center gap-2'>
              <FileText className='h-5 w-5' />
              Tabla de Amortización
            </CardTitle>
            <div className='flex gap-2'>
              <Button
                variant='outline'
                onClick={() => setShowAll(!showAll)}
              >
                {showAll ? 'Mostrar Menos' : 'Mostrar Todo'}
              </Button>
              <Button variant='outline' onClick={() => exportData('clients', 'csv')}>
                <Download className='h-4 w-4 mr-2' />
                Exportar
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className='rounded-md border'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className='w-[100px]'>Mes</TableHead>
                  <TableHead className='text-right'>Cuota</TableHead>
                  <TableHead className='text-right'>Capital</TableHead>
                  <TableHead className='text-right'>Intereses</TableHead>
                  <TableHead className='text-right'>Saldo Restante</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayedSchedule.map((entry) => (
                  <TableRow key={entry.month}>
                    <TableCell className='font-medium'>{entry.month}</TableCell>
                    <TableCell className='text-right'>
                      {formatCurrency(entry.payment)}
                    </TableCell>
                    <TableCell className='text-right'>
                      {formatCurrency(entry.principal)}
                    </TableCell>
                    <TableCell className='text-right'>
                      {formatCurrency(entry.interest)}
                    </TableCell>
                    <TableCell className='text-right'>
                      {formatCurrency(entry.balance)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          
          {!showAll && amortizationSchedule.length > 12 && (
            <div className='text-center mt-4 text-sm text-muted-foreground'>
              Mostrando los primeros 12 meses de {amortizationSchedule.length} total
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
