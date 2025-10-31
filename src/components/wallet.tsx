import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Wallet as WalletIcon, 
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
      avatar: '/avatars/maria.jpg',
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
      avatar: '/avatars/carlos.jpg',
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
      avatar: '/avatars/ana.jpg',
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
      avatar: '/avatars/luis.jpg',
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
      icon: Home,
      color: 'text-blue-600'
    },
    {
      name: 'Refinanciación',
      amount: 2150.50,
      percentage: 17.1,
      icon: CreditCard,
      color: 'text-green-600'
    },
    {
      name: 'Primera Vivienda',
      amount: 1639.75,
      percentage: 13.1,
      icon: FileText,
      color: 'text-purple-600'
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

export function Wallet() {
  const [isOpen, setIsOpen] = useState(false)

  const { currentMonth, users, categories } = mockCommissions

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(true)}
        className="gap-2"
      >
        <WalletIcon className="h-4 w-4" />
        <span className="hidden sm:inline">{formatCurrency(currentMonth.total)}</span>
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] w-full">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <WalletIcon className="h-5 w-5" />
              Comisiones del Período
            </DialogTitle>
            <DialogDescription>
              Resumen de comisiones generadas por el equipo en el período actual
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">Resumen</TabsTrigger>
              <TabsTrigger value="users">Por Usuario</TabsTrigger>
              <TabsTrigger value="categories">Por Categoría</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
              {/* Resumen general */}
              <div className="grid gap-4 md:grid-cols-3">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      Total Actual
                    </CardTitle>
                    <Euro className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{formatCurrency(currentMonth.total)}</div>
                    <p className="text-xs text-muted-foreground">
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
                    <p className="text-xs text-muted-foreground">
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
                    <p className="text-xs text-muted-foreground">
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
              <div className="space-y-4">
                {users.map((user) => (
                  <Card key={user.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                            <User className="h-5 w-5 text-muted-foreground" />
                          </div>
                          <div>
                            <CardTitle className="text-lg">{user.name}</CardTitle>
                            <CardDescription>{user.role}</CardDescription>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold">{formatCurrency(user.currentMonth)}</div>
                          <div className={`text-sm ${user.growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {formatPercentage(user.growth)} vs mes anterior
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Transacciones</p>
                          <p className="font-medium">{user.transactions}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Categoría Principal</p>
                          <p className="font-medium">{user.topCategory}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Mes Anterior</p>
                          <p className="font-medium">{formatCurrency(user.previousMonth)}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="categories" className="space-y-4">
              <div className="space-y-4">
                {categories.map((category) => {
                  const IconComponent = category.icon
                  return (
                    <Card key={category.name}>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <IconComponent className={`h-5 w-5 ${category.color}`} />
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
        </DialogContent>
      </Dialog>
    </>
  )
}
