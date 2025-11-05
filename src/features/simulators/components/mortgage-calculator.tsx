import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Card, CardContent } from '@/components/ui/card'
import { 
  DollarSign, 
  Percent, 
  Calendar,
  Home,
  Calculator
} from 'lucide-react'

interface MortgageCalculation {
  principal: number
  interestRate: number
  termMonths: number
  monthlyPayment: number
  totalInterest: number
  totalAmount: number
}

export function MortgageCalculator() {
  const [principal, setPrincipal] = useState(150000)
  const [interestRate, setInterestRate] = useState(3.5)
  const [termYears, setTermYears] = useState(30)
  const [calculation, setCalculation] = useState<MortgageCalculation | null>(null)

  // Calcular hipoteca cuando cambien los valores
  useEffect(() => {
    const termMonths = termYears * 12
    const monthlyRate = interestRate / 100 / 12
    
    if (monthlyRate === 0) {
      // Si no hay interés, pago mensual = principal / meses
      const monthlyPayment = principal / termMonths
      setCalculation({
        principal,
        interestRate,
        termMonths,
        monthlyPayment,
        totalInterest: 0,
        totalAmount: principal
      })
    } else {
      // Fórmula estándar de hipoteca
      const monthlyPayment = principal * (monthlyRate * Math.pow(1 + monthlyRate, termMonths)) / 
                            (Math.pow(1 + monthlyRate, termMonths) - 1)
      
      const totalAmount = monthlyPayment * termMonths
      const totalInterest = totalAmount - principal
      
      setCalculation({
        principal,
        interestRate,
        termMonths,
        monthlyPayment,
        totalInterest,
        totalAmount
      })
    }
  }, [principal, interestRate, termYears])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  return (
    <div className='space-y-6'>
      {/* Capital Solicitado */}
      <div className='space-y-3'>
        <Label htmlFor='principal' className='flex items-center gap-2'>
          <DollarSign className='h-4 w-4' />
          Capital Solicitado (€)
        </Label>
        <div className='space-y-2'>
          <Input
            id='principal'
            type='number'
            value={principal}
            onChange={(e) => setPrincipal(Number(e.target.value))}
            className='text-lg'
          />
          <Slider
            value={[principal]}
            onValueChange={(value) => setPrincipal(value[0])}
            max={1000000}
            min={50000}
            step={10000}
            className='w-full'
          />
          <div className='flex justify-between text-sm text-muted-foreground'>
            <span>€50,000</span>
            <span>€1,000,000</span>
          </div>
        </div>
      </div>

      {/* Tipo de Interés */}
      <div className='space-y-3'>
        <Label htmlFor='interestRate' className='flex items-center gap-2'>
          <Percent className='h-4 w-4' />
          Tipo de Interés (%)
        </Label>
        <div className='space-y-2'>
          <Input
            id='interestRate'
            type='number'
            value={interestRate}
            onChange={(e) => setInterestRate(Number(e.target.value))}
            step={0.1}
            className='text-lg'
          />
          <Slider
            value={[interestRate]}
            onValueChange={(value) => setInterestRate(value[0])}
            max={10}
            min={0.5}
            step={0.1}
            className='w-full'
          />
          <div className='flex justify-between text-sm text-muted-foreground'>
            <span>0.5%</span>
            <span>10%</span>
          </div>
        </div>
      </div>

      {/* Plazo en Años */}
      <div className='space-y-3'>
        <Label htmlFor='termYears' className='flex items-center gap-2'>
          <Calendar className='h-4 w-4' />
          Plazo (años)
        </Label>
        <div className='space-y-2'>
          <Input
            id='termYears'
            type='number'
            value={termYears}
            onChange={(e) => setTermYears(Number(e.target.value))}
            className='text-lg'
          />
          <Slider
            value={[termYears]}
            onValueChange={(value) => setTermYears(value[0])}
            max={40}
            min={5}
            step={1}
            className='w-full'
          />
          <div className='flex justify-between text-sm text-muted-foreground'>
            <span>5 años</span>
            <span>40 años</span>
          </div>
        </div>
      </div>

      {/* Resultado */}
      {calculation && (
        <Card className='bg-primary/5 border-primary/20'>
          <CardContent className='pt-6'>
            <div className='text-center space-y-4'>
              <div className='text-3xl font-bold text-primary'>
                {formatCurrency(calculation.monthlyPayment)}
              </div>
              <div className='text-sm text-muted-foreground'>
                Cuota mensual estimada
              </div>
              
              <div className='grid grid-cols-2 gap-4 pt-4 border-t'>
                <div className='text-center'>
                  <div className='text-lg font-semibold'>
                    {formatCurrency(calculation.totalAmount)}
                  </div>
                  <div className='text-xs text-muted-foreground'>
                    Total a pagar
                  </div>
                </div>
                <div className='text-center'>
                  <div className='text-lg font-semibold'>
                    {formatCurrency(calculation.totalInterest)}
                  </div>
                  <div className='text-xs text-muted-foreground'>
                    Intereses totales
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Botones de acción */}
      <div className='flex gap-2'>
        <Button className='flex-1' size='lg'>
          <Calculator className='h-4 w-4 mr-2' />
          Calcular
        </Button>
        <Button variant='outline' size='lg'>
          <Home className='h-4 w-4 mr-2' />
          Guardar
        </Button>
      </div>
    </div>
  )
}
