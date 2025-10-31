import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table as TableComponent,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { UnifiedHeader } from '@/components/layout/unified-header'
import { Main } from '@/components/layout/main'
import { 
  Wallet, 
  TrendingUp, 
  TrendingDown,
  Euro,
  Calendar,
  User,
  Home,
  CreditCard,
  FileText
} from 'lucide-react'

// Datos de ejemplo para comisiones
const mockCommissions = {
  currentMonth: {
    total: 12540.50,
    previousMonth: 11820.30,
    growth: 6.1
  },
  users: [
    {
      id: '1',
      name: 'María González',
      role: 'Asesor Senior',
      currentMonth: 3250.75,
      previousMonth: 2890.50,
      growth: 12.5,
      transactions: 15,
      topCategory: 'Hipotecas'
    },
    {
      id: '2',
      name: 'Carlos Rodríguez',
      role: 'Asesor',
      currentMonth: 2890.25,
      previousMonth: 3120.80,
      growth: -7.4,
      transactions: 12,
      topCategory: 'Refinanciación'
    },
    {
      id: '3',
      name: 'Ana Martín',
      role: 'Asesor Junior',
      currentMonth: 2150.00,
      previousMonth: 1980.45,
      growth: 8.6,
      transactions: 8,
      topCategory: 'Primera Vivienda'
    },
    {
      id: '4',
      name: 'Luis García',
      role: 'Asesor Senior',
      currentMonth: 4249.50,
      previousMonth: 3829.55,
      growth: 11.0,
      transactions: 18,
      topCategory: 'Hipotecas'
    }
  ],
  categories: [
    {
      name: 'Hipotecas',
      amount: 8750.25,
      percentage: 69.7,
      icon: Home
    },
    {
      name: 'Refinanciación',
      amount: 2150.50,
      percentage: 17.1,
      icon: CreditCard
    },
    {
      name: 'Primera Vivienda',
      amount: 1639.75,
      percentage: 13.1,
      icon: FileText
    }
  ]
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

const formatPercentage = (value: number) => {
  const sign = value >= 0 ? '+' : ''
  return `${sign}${value.toFixed(1)}%`
}

export function Comisiones() {
  const { currentMonth, users, categories } = mockCommissions

  return (
    <>
      <UnifiedHeader />

      <Main>
        <div className='mb-6 flex items-center justify-between'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>Comisiones</h1>
            <p className='text-muted-foreground'>
              Resumen de comisiones generadas por el equipo en el período actual
            </p>
          </div>
        </div>

        <Tabs defaultValue="overview" className="w-full">
          <div className='w-full overflow-x-auto pb-2'>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">Resumen</TabsTrigger>
              <TabsTrigger value="users">Por Usuario</TabsTrigger>
              <TabsTrigger value="categories">Por Categoría</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="overview" className="space-y-4">
            {/* Resumen general */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Actual
                  </CardTitle>
                  <Euro className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(currentMonth.total)}</div>
                  <p className="text-muted-foreground text-xs">
                    Este mes
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Mes Anterior
                  </CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(currentMonth.previousMonth)}</div>
                  <p className="text-muted-foreground text-xs">
                    Comparación
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Crecimiento
                  </CardTitle>
                  {currentMonth.growth >= 0 ? (
                    <TrendingUp className="h-4 w-4 text-green-600" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-600" />
                  )}
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${currentMonth.growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatPercentage(currentMonth.growth)}
                  </div>
                  <p className="text-muted-foreground text-xs">
                    vs mes anterior
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Top 3 usuarios */}
            <Card>
              <CardHeader>
                <CardTitle>Top 3 Asesores</CardTitle>
                <CardDescription>
                  Los asesores con mayor comisión este mes
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {users.slice(0, 3).map((user, index) => (
                    <div key={user.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-muted">
                          <span className="text-sm font-medium">{index + 1}</span>
                        </div>
                        <div>
                          <p className="font-medium">{user.name}</p>
                          <p className="text-sm text-muted-foreground">{user.role}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">{formatCurrency(user.currentMonth)}</p>
                        <p className={`text-xs ${user.growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {formatPercentage(user.growth)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Comisiones por Usuario
                </CardTitle>
                <CardDescription>
                  Rendimiento y comisiones generadas por cada asesor
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <TableComponent>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Usuario</TableHead>
                      <TableHead>Rol</TableHead>
                      <TableHead className="text-right">Este Mes</TableHead>
                      <TableHead className="text-right">Mes Anterior</TableHead>
                      <TableHead className="text-right">Crecimiento</TableHead>
                      <TableHead className="text-right">Transacciones</TableHead>
                      <TableHead>Categoría Principal</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow key={user.id} className="hover:bg-muted/50">
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                              <User className="h-4 w-4 text-muted-foreground" />
                            </div>
                            <div>
                              <div className="font-medium">{user.name}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm text-muted-foreground">{user.role}</div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="font-medium">{formatCurrency(user.currentMonth)}</div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="text-sm text-muted-foreground">{formatCurrency(user.previousMonth)}</div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className={`font-medium ${user.growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {formatPercentage(user.growth)}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="font-medium">{user.transactions}</div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">{user.topCategory}</div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </TableComponent>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="categories" className="space-y-4">
            <div className="space-y-4">
              {categories.map((category) => {
                const IconComponent = category.icon
                return (
                  <Card key={category.name} className="hover:shadow-md transition-shadow">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <IconComponent className="h-5 w-5 text-muted-foreground" />
                          <div>
                            <CardTitle className="text-lg">{category.name}</CardTitle>
                            <CardDescription>
                              {category.percentage}% del total
                            </CardDescription>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold">{formatCurrency(category.amount)}</div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full transition-all duration-300"
                          style={{ width: `${category.percentage}%` }}
                        />
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </TabsContent>
        </Tabs>
      </Main>
    </>
  )
}
