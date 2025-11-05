import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { type Mortgage } from '@/types/hipoteca'
import { useCreateMortgage, useUpdateMortgage } from '../hooks'
import { useClients } from '@/features/clients/hooks'

const mortgageFormSchema = z.object({
  clientId: z.string().min(1, 'Debe seleccionar un cliente'),
  amount: z.number().min(10000, 'El monto mínimo es €10,000'),
  interestRate: z.number().min(0.1, 'El tipo de interés mínimo es 0.1%').max(20, 'El tipo de interés máximo es 20%'),
  termMonths: z.number().min(12, 'El plazo mínimo es 12 meses').max(480, 'El plazo máximo es 480 meses'),
  status: z.enum(['PENDING', 'UNDER_REVIEW', 'APPROVED', 'DENIED', 'SIGNED', 'CLOSED']),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  notes: z.string().optional(),
})

type MortgageFormValues = z.infer<typeof mortgageFormSchema>

interface MortgageModalProps {
  mortgage?: Mortgage | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function MortgageModal({ mortgage, open, onOpenChange }: MortgageModalProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [monthlyPayment, setMonthlyPayment] = useState(0)
  const isEditing = !!mortgage
  const createMortgage = useCreateMortgage()
  const updateMortgage = useUpdateMortgage()
  const { data: clients = [] } = useClients()

  const form = useForm<MortgageFormValues>({
    resolver: zodResolver(mortgageFormSchema),
    defaultValues: {
      clientId: '',
      amount: 150000,
      interestRate: 3.5,
      termMonths: 360,
      status: 'PENDING',
      startDate: '',
      endDate: '',
      notes: '',
    },
  })

  // Calcular cuota mensual cuando cambien los valores
  const watchedValues = form.watch(['amount', 'interestRate', 'termMonths'])
  
  useEffect(() => {
    const [amount, interestRate, termMonths] = watchedValues
    if (amount && interestRate && termMonths) {
      const monthlyRate = interestRate / 100 / 12
      if (monthlyRate === 0) {
        setMonthlyPayment(amount / termMonths)
      } else {
        const payment = amount * (monthlyRate * Math.pow(1 + monthlyRate, termMonths)) / 
                      (Math.pow(1 + monthlyRate, termMonths) - 1)
        setMonthlyPayment(payment)
      }
    }
  }, [watchedValues])

  // Actualizar formulario cuando cambie la hipoteca
  useEffect(() => {
    if (mortgage) {
      form.reset({
        clientId: mortgage.clientId,
        amount: mortgage.amount,
        interestRate: mortgage.interestRate,
        termMonths: mortgage.termMonths,
        status: mortgage.status,
        startDate: mortgage.startDate ? mortgage.startDate.toISOString().split('T')[0] : '',
        endDate: mortgage.endDate ? mortgage.endDate.toISOString().split('T')[0] : '',
        notes: mortgage.notes || '',
      })
    } else {
      form.reset({
        clientId: '',
        amount: 150000,
        interestRate: 3.5,
        termMonths: 360,
        status: 'PENDING',
        startDate: '',
        endDate: '',
        notes: '',
      })
    }
  }, [mortgage, form])

  const onSubmit = async (values: MortgageFormValues) => {
    setIsLoading(true)
    try {
      const payload = {
        clientId: values.clientId,
        amount: values.amount,
        interestRate: values.interestRate,
        termMonths: values.termMonths,
        status: values.status,
        notes: values.notes,
        startDate: values.startDate ? new Date(values.startDate).getTime() : undefined,
        endDate: values.endDate ? new Date(values.endDate).getTime() : undefined,
        monthlyPayment,
      }
      if (isEditing && mortgage?.id) {
        await updateMortgage.mutateAsync({ id: mortgage.id, data: payload })
      } else {
        await createMortgage.mutateAsync(payload)
      }
      onOpenChange(false)
      form.reset()
    } catch (error) {
      console.error('Error al guardar hipoteca:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    onOpenChange(false)
    form.reset()
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className='sm:max-w-[700px] max-h-[90vh] overflow-y-auto'>
        <DialogHeader>
          <DialogTitle>
            {isEditing ? 'Editar Hipoteca' : 'Nueva Hipoteca'}
          </DialogTitle>
          <DialogDescription>
            {isEditing 
              ? 'Modifica la información de la hipoteca seleccionada.'
              : 'Completa la información para registrar una nueva hipoteca.'
            }
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
            <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
              {/* Información básica */}
              <div className='space-y-4'>
                <h3 className='text-base font-medium'>Información Básica</h3>
                
                <FormField
                  control={form.control}
                  name='clientId'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cliente *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder='Selecciona un cliente' />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {clients.map((c: any) => (
                            <SelectItem key={c.id} value={c.id}>
                              {c.name || c.id} - {c.email || ''}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name='amount'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Monto del Préstamo (€) *</FormLabel>
                      <FormControl>
                        <Input 
                          type='number' 
                          placeholder='150000' 
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name='interestRate'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipo de Interés (%) *</FormLabel>
                      <FormControl>
                        <Input 
                          type='number' 
                          placeholder='3.5' 
                          step='0.1'
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name='termMonths'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Plazo (meses) *</FormLabel>
                      <FormControl>
                        <Input 
                          type='number' 
                          placeholder='360' 
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                        />
                      </FormControl>
                      <FormDescription>
                        {field.value ? `${Math.round(field.value / 12)} años` : ''}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name='status'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Estado *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder='Selecciona un estado' />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value='PENDING'>Pendiente</SelectItem>
                          <SelectItem value='UNDER_REVIEW'>En Revisión</SelectItem>
                          <SelectItem value='APPROVED'>Aprobada</SelectItem>
                          <SelectItem value='SIGNED'>Firmada</SelectItem>
                          <SelectItem value='DENIED'>Denegada</SelectItem>
                          <SelectItem value='CLOSED'>Cerrada</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Fechas y resumen */}
              <div className='space-y-4'>
                <h3 className='text-base font-medium'>Fechas y Resumen</h3>
                
                <FormField
                  control={form.control}
                  name='startDate'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Fecha de Inicio</FormLabel>
                      <FormControl>
                        <Input type='date' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name='endDate'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Fecha de Finalización</FormLabel>
                      <FormControl>
                        <Input type='date' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name='notes'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notas</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder='Información adicional sobre la hipoteca...'
                          className='resize-none'
                          rows={3}
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Resumen de cálculo */}
                <Card>
                  <CardHeader className='pb-3'>
                    <CardTitle className='text-sm'>Resumen del Préstamo</CardTitle>
                  </CardHeader>
                  <CardContent className='space-y-2'>
                    <div className='flex justify-between text-sm'>
                      <span>Cuota Mensual:</span>
                      <span className='font-semibold'>{formatCurrency(monthlyPayment)}</span>
                    </div>
                    <div className='flex justify-between text-sm'>
                      <span>Total a Pagar:</span>
                      <span className='font-semibold'>{formatCurrency(monthlyPayment * (form.watch('termMonths') || 0))}</span>
                    </div>
                    <div className='flex justify-between text-sm'>
                      <span>Intereses Totales:</span>
                      <span className='font-semibold'>{formatCurrency((monthlyPayment * (form.watch('termMonths') || 0)) - (form.watch('amount') || 0))}</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            <DialogFooter>
              <Button 
                type='button' 
                variant='outline' 
                onClick={handleClose}
                disabled={isLoading}
              >
                Cancelar
              </Button>
              <Button type='submit' disabled={isLoading}>
                {isLoading ? 'Guardando...' : (isEditing ? 'Actualizar' : 'Crear Hipoteca')}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
