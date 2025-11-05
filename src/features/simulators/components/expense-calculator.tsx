import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { 
  Calculator,
  Home,
  FileText,
  Shield,
  Wrench,
  TrendingUp,
  Download
} from 'lucide-react'

interface ExpenseItem {
  id: string
  name: string
  description: string
  amount: number
  percentage?: number
  isEnabled: boolean
  category: 'notary' | 'tax' | 'insurance' | 'other'
}

export function ExpenseCalculator() {
  const [propertyValue, setPropertyValue] = useState(200000)
  const [expenses, setExpenses] = useState<ExpenseItem[]>([
    {
      id: 'notary',
      name: 'Gastos Notariales',
      description: 'Escritura, registro, gestoría',
      amount: 0,
      percentage: 0.5,
      isEnabled: true,
      category: 'notary'
    },
    {
      id: 'tax',
      name: 'Impuestos',
      description: 'ITP, IVA, IBI',
      amount: 0,
      percentage: 8,
      isEnabled: true,
      category: 'tax'
    },
    {
      id: 'insurance',
      name: 'Seguros',
      description: 'Seguro de hogar, vida',
      amount: 0,
      percentage: 0.3,
      isEnabled: true,
      category: 'insurance'
    },
    {
      id: 'appraisal',
      name: 'Tasación',
      description: 'Valoración de la propiedad',
      amount: 300,
      isEnabled: true,
      category: 'other'
    },
    {
      id: 'survey',
      name: 'Inspección Técnica',
      description: 'ITV de la vivienda',
      amount: 200,
      isEnabled: true,
      category: 'other'
    },
    {
      id: 'bank',
      name: 'Gastos Bancarios',
      description: 'Comisiones, apertura',
      amount: 500,
      isEnabled: true,
      category: 'other'
    },
    {
      id: 'furniture',
      name: 'Muebles y Electrodomésticos',
      description: 'Acondicionamiento inicial',
      amount: 0,
      isEnabled: false,
      category: 'other'
    },
    {
      id: 'renovation',
      name: 'Reformas',
      description: 'Obras de mejora',
      amount: 0,
      isEnabled: false,
      category: 'other'
    }
  ])

  const updateExpense = (id: string, updates: Partial<ExpenseItem>) => {
    setExpenses(prev => prev.map(expense => 
      expense.id === id ? { ...expense, ...updates } : expense
    ))
  }

  const calculateExpenseAmount = (expense: ExpenseItem) => {
    if (expense.percentage) {
      return (propertyValue * expense.percentage) / 100
    }
    return expense.amount
  }

  const getTotalExpenses = () => {
    return expenses
      .filter(expense => expense.isEnabled)
      .reduce((total, expense) => total + calculateExpenseAmount(expense), 0)
  }

  const getTotalWithExpenses = () => {
    return propertyValue + getTotalExpenses()
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'notary':
        return <FileText className='h-4 w-4' />
      case 'tax':
        return <TrendingUp className='h-4 w-4' />
      case 'insurance':
        return <Shield className='h-4 w-4' />
      default:
        return <Wrench className='h-4 w-4' />
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'notary':
        return 'text-blue-600'
      case 'tax':
        return 'text-red-600'
      case 'insurance':
        return 'text-green-600'
      default:
        return 'text-gray-600'
    }
  }

  return (
    <div className='space-y-6'>
      {/* Valor de la propiedad */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Home className='h-5 w-5' />
            Valor de la Propiedad
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className='space-y-2'>
            <Label htmlFor='propertyValue'>Valor de Compra (€)</Label>
            <Input
              id='propertyValue'
              type='number'
              value={propertyValue}
              onChange={(e) => setPropertyValue(Number(e.target.value))}
              className='text-lg'
            />
          </div>
        </CardContent>
      </Card>

      {/* Gastos */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Calculator className='h-5 w-5' />
            Gastos Adicionales
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className='space-y-4'>
            {expenses.map((expense) => (
              <div key={expense.id} className='flex items-center space-x-4 p-4 border rounded-lg'>
                <Checkbox
                  checked={expense.isEnabled}
                  onCheckedChange={(checked) => 
                    updateExpense(expense.id, { isEnabled: !!checked })
                  }
                />
                
                <div className='flex-1'>
                  <div className='flex items-center gap-2 mb-1'>
                    <div className={getCategoryColor(expense.category)}>
                      {getCategoryIcon(expense.category)}
                    </div>
                    <Label className='font-medium'>{expense.name}</Label>
                  </div>
                  <p className='text-sm text-muted-foreground mb-2'>
                    {expense.description}
                  </p>
                  
                  <div className='flex items-center gap-2'>
                    {expense.percentage ? (
                      <div className='flex items-center gap-2'>
                        <span className='text-sm'>% del valor:</span>
                        <Input
                          type='number'
                          value={expense.percentage}
                          onChange={(e) => 
                            updateExpense(expense.id, { percentage: Number(e.target.value) })
                          }
                          className='w-20'
                          step={0.1}
                        />
                        <span className='text-sm text-muted-foreground'>
                          = {formatCurrency(calculateExpenseAmount(expense))}
                        </span>
                      </div>
                    ) : (
                      <div className='flex items-center gap-2'>
                        <span className='text-sm'>Importe fijo:</span>
                        <Input
                          type='number'
                          value={expense.amount}
                          onChange={(e) => 
                            updateExpense(expense.id, { amount: Number(e.target.value) })
                          }
                          className='w-32'
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Resumen */}
      <Card className='bg-primary/5 border-primary/20'>
        <CardHeader>
          <CardTitle>Resumen de Gastos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className='space-y-4'>
            <div className='flex justify-between items-center'>
              <span className='text-lg font-medium'>Valor de la Propiedad:</span>
              <span className='text-lg font-bold'>{formatCurrency(propertyValue)}</span>
            </div>
            
            <Separator />
            
            <div className='space-y-2'>
              <div className='flex justify-between items-center'>
                <span>Gastos Adicionales:</span>
                <span className='font-medium'>{formatCurrency(getTotalExpenses())}</span>
              </div>
              
              {expenses
                .filter(expense => expense.isEnabled)
                .map(expense => (
                  <div key={expense.id} className='flex justify-between items-center text-sm text-muted-foreground ml-4'>
                    <span>{expense.name}:</span>
                    <span>{formatCurrency(calculateExpenseAmount(expense))}</span>
                  </div>
                ))}
            </div>
            
            <Separator />
            
            <div className='flex justify-between items-center text-xl font-bold'>
              <span>Total Inversión:</span>
              <span className='text-primary'>{formatCurrency(getTotalExpenses())}</span>
            </div>
            
            <div className='text-sm text-muted-foreground'>
              Incluye valor de la propiedad + todos los gastos adicionales
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Botones de acción */}
      <div className='flex gap-2'>
        <Button className='flex-1' size='lg'>
          <Calculator className='h-4 w-4 mr-2' />
          Recalcular
        </Button>
        <Button variant='outline' size='lg'>
          <Download className='h-4 w-4 mr-2' />
          Exportar PDF
        </Button>
      </div>
    </div>
  )
}
