import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { ThemeToggle } from '@/components/theme-toggle'
import { FullscreenToggle } from '@/components/fullscreen-toggle'
import { 
  Calculator, 
  Home, 
  DollarSign, 
  Percent,
  Calendar,
  TrendingUp,
  FileText,
  Download
} from 'lucide-react'
import { MortgageCalculator } from './components/mortgage-calculator'
import { AmortizationTable } from './components/amortization-table'
import { ExpenseCalculator } from './components/expense-calculator'

export function Simulators() {
  const [activeTab, setActiveTab] = useState('calculator')

  return (
    <>
      <Header>
        <Search />
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeToggle />
          <ThemeSwitch />
          <FullscreenToggle />
          <ConfigDrawer />
          <ProfileDropdown />
        </div>
      </Header>

      <Main>
        <div className='mb-6'>
          <h1 className='text-2xl font-bold tracking-tight'>Simuladores de Hipotecas</h1>
          <p className='text-muted-foreground'>
            Calcula cuotas, tablas de amortización y gastos adicionales
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className='space-y-6'>
          <TabsList className='grid w-full grid-cols-3'>
            <TabsTrigger value='calculator' className='flex items-center gap-2'>
              <Calculator className='h-4 w-4' />
              Calculadora
            </TabsTrigger>
            <TabsTrigger value='amortization' className='flex items-center gap-2'>
              <FileText className='h-4 w-4' />
              Amortización
            </TabsTrigger>
            <TabsTrigger value='expenses' className='flex items-center gap-2'>
              <TrendingUp className='h-4 w-4' />
              Gastos
            </TabsTrigger>
          </TabsList>

          <TabsContent value='calculator' className='space-y-6'>
            <div className='grid gap-6 lg:grid-cols-2'>
              <Card>
                <CardHeader>
                  <CardTitle className='flex items-center gap-2'>
                    <Calculator className='h-5 w-5' />
                    Calculadora de Hipotecas
                  </CardTitle>
                  <CardDescription>
                    Calcula la cuota mensual de tu hipoteca
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <MortgageCalculator />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className='flex items-center gap-2'>
                    <Home className='h-5 w-5' />
                    Resumen del Préstamo
                  </CardTitle>
                  <CardDescription>
                    Información detallada de tu hipoteca
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className='space-y-4'>
                    <div className='grid grid-cols-2 gap-4'>
                      <div className='text-center p-4 bg-muted rounded-lg'>
                        <div className='text-2xl font-bold text-primary'>€1,250</div>
                        <div className='text-sm text-muted-foreground'>Cuota Mensual</div>
                      </div>
                      <div className='text-center p-4 bg-muted rounded-lg'>
                        <div className='text-2xl font-bold text-primary'>€150,000</div>
                        <div className='text-sm text-muted-foreground'>Capital Solicitado</div>
                      </div>
                    </div>
                    <div className='grid grid-cols-2 gap-4'>
                      <div className='text-center p-4 bg-muted rounded-lg'>
                        <div className='text-2xl font-bold text-primary'>3.5%</div>
                        <div className='text-sm text-muted-foreground'>Tipo de Interés</div>
                      </div>
                      <div className='text-center p-4 bg-muted rounded-lg'>
                        <div className='text-2xl font-bold text-primary'>30 años</div>
                        <div className='text-sm text-muted-foreground'>Plazo</div>
                      </div>
                    </div>
                    <div className='pt-4 border-t'>
                      <div className='flex justify-between items-center'>
                        <span className='font-medium'>Total a Pagar:</span>
                        <span className='text-xl font-bold'>€450,000</span>
                      </div>
                      <div className='flex justify-between items-center text-sm text-muted-foreground'>
                        <span>Intereses Totales:</span>
                        <span>€300,000</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value='amortization' className='space-y-6'>
            <Card>
              <CardHeader>
                <CardTitle className='flex items-center gap-2'>
                  <FileText className='h-5 w-5' />
                  Tabla de Amortización
                </CardTitle>
                <CardDescription>
                  Desglose detallado de cada cuota de tu hipoteca
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AmortizationTable />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value='expenses' className='space-y-6'>
            <Card>
              <CardHeader>
                <CardTitle className='flex items-center gap-2'>
                  <TrendingUp className='h-5 w-5' />
                  Calculadora de Gastos Adicionales
                </CardTitle>
                <CardDescription>
                  Calcula todos los gastos asociados a tu hipoteca
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ExpenseCalculator />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </Main>
    </>
  )
}
