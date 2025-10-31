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
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { UnifiedHeader } from '@/components/layout/unified-header'
import { Main } from '@/components/layout/main'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Calendar,
  Clock,
  Plus,
  CheckCircle,
  User,
  FileText,
  Phone,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Grid3X3,
  List,
  CalendarDays
} from 'lucide-react'

// Datos de ejemplo para eventos del calendario
const mockEvents = [
  {
    id: '1',
    title: 'Reunión con Cliente - María González',
    type: 'reunion',
    client: 'María González',
    date: '2024-01-15',
    time: '10:00',
    duration: '60 min',
    priority: 'alta',
    status: 'programada',
    description: 'Revisión de documentación hipotecaria',
    location: 'Oficina Principal',
    color: 'blue'
  },
  {
    id: '2',
    title: 'Llamada de Seguimiento - Juan Pérez',
    type: 'llamada',
    client: 'Juan Pérez',
    date: '2024-01-16',
    time: '14:00',
    duration: '30 min',
    priority: 'media',
    status: 'completada',
    description: 'Seguimiento de solicitud de hipoteca',
    color: 'green'
  },
  {
    id: '3',
    title: 'Revisión de Documentos',
    type: 'tarea',
    date: '2024-01-17',
    time: '09:00',
    duration: '120 min',
    priority: 'alta',
    status: 'pendiente',
    description: 'Revisar documentación de 5 clientes',
    color: 'red'
  },
  {
    id: '4',
    title: 'Presentación de Propuesta - Carmen López',
    type: 'presentacion',
    client: 'Carmen López',
    date: '2024-01-18',
    time: '11:00',
    duration: '45 min',
    priority: 'alta',
    status: 'programada',
    description: 'Presentar propuesta de refinanciación',
    location: 'Sala de Conferencias',
    color: 'purple'
  }
]

// Colores disponibles para eventos
const eventColors = [
  { name: 'Azul', value: 'blue', class: 'bg-blue-100 text-blue-800 border-blue-200' },
  { name: 'Verde', value: 'green', class: 'bg-green-100 text-green-800 border-green-200' },
  { name: 'Rojo', value: 'red', class: 'bg-red-100 text-red-800 border-red-200' },
  { name: 'Amarillo', value: 'yellow', class: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
  { name: 'Púrpura', value: 'purple', class: 'bg-purple-100 text-purple-800 border-purple-200' },
  { name: 'Rosa', value: 'pink', class: 'bg-pink-100 text-pink-800 border-pink-200' },
  { name: 'Indigo', value: 'indigo', class: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  { name: 'Gris', value: 'gray', class: 'bg-gray-100 text-gray-800 border-gray-200' }
]

// Datos de ejemplo para tareas
const mockTasks = [
  {
    id: '1',
    title: 'Revisar documentación de María González',
    description: 'Verificar todos los documentos para la solicitud de hipoteca',
    priority: 'alta',
    status: 'pendiente',
    dueDate: '2024-01-15',
    client: 'María González',
    category: 'documentacion'
  },
  {
    id: '2',
    title: 'Llamar a banco para consulta',
    description: 'Consultar condiciones actuales de hipotecas',
    priority: 'media',
    status: 'en_progreso',
    dueDate: '2024-01-16',
    category: 'consulta'
  },
  {
    id: '3',
    title: 'Preparar presentación para cliente',
    description: 'Crear presentación de propuesta de refinanciación',
    priority: 'alta',
    status: 'completada',
    dueDate: '2024-01-14',
    client: 'Carmen López',
    category: 'presentacion'
  },
  {
    id: '4',
    title: 'Actualizar base de datos de clientes',
    description: 'Sincronizar información de clientes con sistema',
    priority: 'baja',
    status: 'pendiente',
    dueDate: '2024-01-20',
    category: 'administrativo'
  }
]

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'alta':
      return 'bg-red-100 text-red-800 border-red-200'
    case 'media':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200'
    case 'baja':
      return 'bg-green-100 text-green-800 border-green-200'
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200'
  }
}

const getPriorityText = (priority: string) => {
  switch (priority) {
    case 'alta':
      return 'Alta'
    case 'media':
      return 'Media'
    case 'baja':
      return 'Baja'
    default:
      return 'Normal'
  }
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'programada':
    case 'pendiente':
      return 'bg-blue-100 text-blue-800 border-blue-200'
    case 'en_progreso':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200'
    case 'completada':
      return 'bg-green-100 text-green-800 border-green-200'
    case 'cancelada':
      return 'bg-red-100 text-red-800 border-red-200'
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200'
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'programada':
      return 'Programada'
    case 'pendiente':
      return 'Pendiente'
    case 'en_progreso':
      return 'En Progreso'
    case 'completada':
      return 'Completada'
    case 'cancelada':
      return 'Cancelada'
    default:
      return 'Desconocido'
  }
}

const getTypeIcon = (type: string) => {
  switch (type) {
    case 'reunion':
      return <User className="h-4 w-4 text-muted-foreground" />
    case 'llamada':
      return <Phone className="h-4 w-4 text-muted-foreground" />
    case 'presentacion':
      return <FileText className="h-4 w-4 text-muted-foreground" />
    case 'tarea':
      return <CheckCircle className="h-4 w-4 text-muted-foreground" />
    default:
      return <Calendar className="h-4 w-4 text-muted-foreground" />
  }
}

function Calendario() {
  const [isEventDialogOpen, setIsEventDialogOpen] = useState(false)
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false)
  const [currentDate, setCurrentDate] = useState(new Date())
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month')
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [events, setEvents] = useState(mockEvents)
  const [tasks] = useState(mockTasks)
  
  // Estados para el formulario de nuevo evento
  const [newEvent, setNewEvent] = useState({
    title: '',
    type: 'reunion',
    client: '',
    date: '',
    time: '',
    duration: '60 min',
    priority: 'media',
    description: '',
    location: '',
    color: 'blue'
  })

  // Generar días del mes actual
  const generateCalendarDays = () => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    const firstDay = new Date(year, month, 1)
    const startDate = new Date(firstDay)
    startDate.setDate(startDate.getDate() - firstDay.getDay())
    
    const days = []
    const current = new Date(startDate)
    
    for (let i = 0; i < 42; i++) {
      days.push(new Date(current))
      current.setDate(current.getDate() + 1)
    }
    
    return days
  }

  // Generar horas del día (8:00 - 20:00)
  const generateDayHours = () => {
    const hours = []
    for (let i = 8; i <= 20; i++) {
      hours.push(i)
    }
    return hours
  }

  // Obtener eventos para una fecha específica
  const getEventsForDate = (date: Date) => {
    return events.filter(event => {
      const eventDate = new Date(event.date)
      return eventDate.toDateString() === date.toDateString()
    })
  }

  // Obtener eventos para una hora específica
  const getEventsForHour = (hour: number) => {
    return events.filter(event => {
      const eventHour = parseInt(event.time.split(':')[0])
      const eventDate = new Date(event.date)
      return eventDate.toDateString() === selectedDate.toDateString() && eventHour === hour
    })
  }

  // Crear nuevo evento
  const handleCreateEvent = () => {
    if (!newEvent.title || !newEvent.date || !newEvent.time) {
      alert('Por favor completa todos los campos obligatorios')
      return
    }

    const event = {
      id: Date.now().toString(),
      ...newEvent,
      status: 'programada'
    }

    setEvents(prev => [...prev, event])
    setNewEvent({
      title: '',
      type: 'reunion',
      client: '',
      date: '',
      time: '',
      duration: '60 min',
      priority: 'media',
      description: '',
      location: '',
      color: 'blue'
    })
    setIsEventDialogOpen(false)
  }

  // Obtener clase de color para evento
  const getEventColorClass = (color: string) => {
    const colorConfig = eventColors.find(c => c.value === color)
    return colorConfig?.class || 'bg-blue-100 text-blue-800 border-blue-200'
  }

  // Inicializar formulario de nuevo evento
  const initializeNewEvent = () => {
    const today = new Date()
    const todayString = today.toISOString().split('T')[0]
    const timeString = today.toTimeString().split(' ')[0].slice(0, 5)
    
    setNewEvent({
      title: '',
      type: 'reunion',
      client: '',
      date: todayString,
      time: timeString,
      duration: '60 min',
      priority: 'media',
      description: '',
      location: '',
      color: 'blue'
    })
  }

  // Abrir modal de nuevo evento
  const openEventDialog = () => {
    initializeNewEvent()
    setIsEventDialogOpen(true)
  }

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev)
      if (direction === 'prev') {
        newDate.setMonth(newDate.getMonth() - 1)
      } else {
        newDate.setMonth(newDate.getMonth() + 1)
      }
      return newDate
    })
  }

  const navigateWeek = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev)
      if (direction === 'prev') {
        newDate.setDate(newDate.getDate() - 7)
      } else {
        newDate.setDate(newDate.getDate() + 7)
      }
      return newDate
    })
  }

  const navigateDay = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev)
      if (direction === 'prev') {
        newDate.setDate(newDate.getDate() - 1)
      } else {
        newDate.setDate(newDate.getDate() + 1)
      }
      return newDate
    })
  }

  const isToday = (date: Date) => {
    const today = new Date()
    return date.toDateString() === today.toDateString()
  }

  const isCurrentMonth = (date: Date) => {
    return date.getMonth() === currentDate.getMonth()
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('es-ES', { 
      year: 'numeric', 
      month: 'long' 
    })
  }

  const formatWeekRange = (date: Date) => {
    const startOfWeek = new Date(date)
    startOfWeek.setDate(date.getDate() - date.getDay())
    const endOfWeek = new Date(startOfWeek)
    endOfWeek.setDate(startOfWeek.getDate() + 6)
    
    return `${startOfWeek.getDate()} - ${endOfWeek.getDate()} de ${endOfWeek.toLocaleDateString('es-ES', { month: 'long' })}`
  }

  const formatDay = (date: Date) => {
    return date.toLocaleDateString('es-ES', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })
  }

  const calendarDays = generateCalendarDays()
  const dayHours = generateDayHours()

  return (
    <>
      <UnifiedHeader />

      <Main>
        <div className='mb-6 flex items-center justify-between'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>Calendario</h1>
            <p className='text-muted-foreground'>
              Gestiona eventos, reuniones y tareas de manera organizada
            </p>
          </div>
          <div className="flex gap-2">
            <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <Plus className="h-4 w-4" />
                  Nueva Tarea
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Crear Nueva Tarea</DialogTitle>
                  <DialogDescription>
                    Añade una nueva tarea a tu lista de pendientes
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="task-title">Título de la Tarea</Label>
                    <Input id="task-title" placeholder="Ej: Revisar documentación" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="task-description">Descripción</Label>
                    <Textarea id="task-description" placeholder="Descripción detallada de la tarea" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="task-priority">Prioridad</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar prioridad" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="alta">Alta</SelectItem>
                        <SelectItem value="media">Media</SelectItem>
                        <SelectItem value="baja">Baja</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="task-due-date">Fecha de Vencimiento</Label>
                    <Input id="task-due-date" type="date" />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setIsTaskDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button onClick={() => setIsTaskDialogOpen(false)}>
                    Crear Tarea
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
            
            <Dialog open={isEventDialogOpen} onOpenChange={setIsEventDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2" onClick={openEventDialog}>
                  <Plus className="h-4 w-4" />
                  Nuevo Evento
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Crear Nuevo Evento</DialogTitle>
                  <DialogDescription>
                    Programa un nuevo evento en tu calendario
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="event-title">Título del Evento *</Label>
                    <Input 
                      id="event-title" 
                      placeholder="Ej: Reunión con Cliente"
                      value={newEvent.title}
                      onChange={(e) => setNewEvent(prev => ({ ...prev, title: e.target.value }))}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="event-type">Tipo de Evento</Label>
                      <Select 
                        value={newEvent.type} 
                        onValueChange={(value) => setNewEvent(prev => ({ ...prev, type: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar tipo" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="reunion">Reunión</SelectItem>
                          <SelectItem value="llamada">Llamada</SelectItem>
                          <SelectItem value="presentacion">Presentación</SelectItem>
                          <SelectItem value="tarea">Tarea</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="event-priority">Prioridad</Label>
                      <Select 
                        value={newEvent.priority} 
                        onValueChange={(value) => setNewEvent(prev => ({ ...prev, priority: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar prioridad" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="alta">Alta</SelectItem>
                          <SelectItem value="media">Media</SelectItem>
                          <SelectItem value="baja">Baja</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="event-date">Fecha *</Label>
                      <Input 
                        id="event-date" 
                        type="date" 
                        value={newEvent.date}
                        onChange={(e) => setNewEvent(prev => ({ ...prev, date: e.target.value }))}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="event-time">Hora *</Label>
                      <Input 
                        id="event-time" 
                        type="time" 
                        value={newEvent.time}
                        onChange={(e) => setNewEvent(prev => ({ ...prev, time: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="event-duration">Duración</Label>
                      <Select 
                        value={newEvent.duration} 
                        onValueChange={(value) => setNewEvent(prev => ({ ...prev, duration: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar duración" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="15 min">15 minutos</SelectItem>
                          <SelectItem value="30 min">30 minutos</SelectItem>
                          <SelectItem value="60 min">1 hora</SelectItem>
                          <SelectItem value="90 min">1.5 horas</SelectItem>
                          <SelectItem value="120 min">2 horas</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="event-client">Cliente</Label>
                      <Input 
                        id="event-client" 
                        placeholder="Nombre del cliente"
                        value={newEvent.client}
                        onChange={(e) => setNewEvent(prev => ({ ...prev, client: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="event-location">Ubicación</Label>
                    <Input 
                      id="event-location" 
                      placeholder="Ej: Oficina Principal, Sala de Conferencias"
                      value={newEvent.location}
                      onChange={(e) => setNewEvent(prev => ({ ...prev, location: e.target.value }))}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Color del Evento</Label>
                    <div className="grid grid-cols-4 gap-2">
                      {eventColors.map((color) => (
                        <button
                          key={color.value}
                          type="button"
                          className={`p-3 rounded-lg border-2 transition-all ${
                            newEvent.color === color.value 
                              ? 'border-primary ring-2 ring-primary/20' 
                              : 'border-border hover:border-primary/50'
                          }`}
                          onClick={() => setNewEvent(prev => ({ ...prev, color: color.value }))}
                        >
                          <div className={`w-full h-4 rounded ${color.class.split(' ')[0]}`}></div>
                          <span className="text-xs mt-1">{color.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="event-description">Descripción</Label>
                    <Textarea 
                      id="event-description" 
                      placeholder="Descripción del evento"
                      value={newEvent.description}
                      onChange={(e) => setNewEvent(prev => ({ ...prev, description: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setIsEventDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button onClick={handleCreateEvent}>
                    Crear Evento
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <Tabs defaultValue="calendario" className="w-full">
          <div className='w-full overflow-x-auto pb-2'>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="calendario">Calendario</TabsTrigger>
              <TabsTrigger value="eventos">Eventos</TabsTrigger>
              <TabsTrigger value="tareas">Tareas</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="calendario" className="space-y-4">
            {/* Controles del calendario */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <h2 className="text-xl font-semibold">
                      {viewMode === 'month' && formatDate(currentDate)}
                      {viewMode === 'week' && formatWeekRange(currentDate)}
                      {viewMode === 'day' && formatDay(currentDate)}
                    </h2>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => viewMode === 'month' ? navigateMonth('prev') : viewMode === 'week' ? navigateWeek('prev') : navigateDay('prev')}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentDate(new Date())}
                      >
                        Hoy
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => viewMode === 'month' ? navigateMonth('next') : viewMode === 'week' ? navigateWeek('next') : navigateDay('next')}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant={viewMode === 'month' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setViewMode('month')}
                    >
                      <Grid3X3 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant={viewMode === 'week' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setViewMode('week')}
                    >
                      <CalendarDays className="h-4 w-4" />
                    </Button>
                    <Button
                      variant={viewMode === 'day' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setViewMode('day')}
                    >
                      <List className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {/* Vista del calendario */}
            {viewMode === 'month' && (
              <Card>
                <CardContent className="p-0">
                  <div className="grid grid-cols-7 border-b">
                    {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(day => (
                      <div key={day} className="p-4 text-center font-medium text-muted-foreground border-r last:border-r-0">
                        {day}
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-7">
                    {calendarDays.map((day, index) => {
                      const events = getEventsForDate(day)
                      return (
                        <div
                          key={index}
                          className={`min-h-[120px] p-2 border-r border-b last:border-r-0 cursor-pointer hover:bg-muted/50 ${
                            !isCurrentMonth(day) ? 'bg-muted/30 text-muted-foreground' : ''
                          } ${isToday(day) ? 'bg-blue-50 dark:bg-blue-950' : ''}`}
                          onClick={() => setSelectedDate(day)}
                        >
                          <div className={`text-sm font-medium mb-1 ${isToday(day) ? 'text-blue-600' : ''}`}>
                            {day.getDate()}
                          </div>
                          <div className="space-y-1">
                            {events.slice(0, 3).map(event => (
                              <div
                                key={event.id}
                                className={`text-xs p-1 rounded truncate ${getEventColorClass(event.color)}`}
                              >
                                {event.time} {event.title}
                              </div>
                            ))}
                            {events.length > 3 && (
                              <div className="text-xs text-muted-foreground">
                                +{events.length - 3} más
                              </div>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

            {viewMode === 'week' && (
              <Card>
                <CardContent className="p-0">
                  <div className="grid grid-cols-8 border-b">
                    <div className="p-4 font-medium text-muted-foreground">Hora</div>
                    {Array.from({ length: 7 }, (_, i) => {
                      const date = new Date(currentDate)
                      date.setDate(currentDate.getDate() - currentDate.getDay() + i)
                      return (
                        <div key={i} className="p-4 text-center font-medium text-muted-foreground border-l">
                          <div className="text-sm">{date.toLocaleDateString('es-ES', { weekday: 'short' })}</div>
                          <div className={`text-lg ${isToday(date) ? 'text-blue-600' : ''}`}>{date.getDate()}</div>
                        </div>
                      )
                    })}
                  </div>
                  <div className="grid grid-cols-8">
                    {dayHours.map(hour => (
                      <div key={hour} className="contents">
                        <div className="p-2 text-sm text-muted-foreground border-b">
                          {hour}:00
                        </div>
                        {Array.from({ length: 7 }, (_, i) => {
                          const date = new Date(currentDate)
                          date.setDate(currentDate.getDate() - currentDate.getDay() + i)
                          const events = getEventsForHour(hour).filter(event => {
                            const eventDate = new Date(event.date)
                            return eventDate.toDateString() === date.toDateString()
                          })
                          return (
                            <div key={i} className="min-h-[60px] p-1 border-b border-l">
                              {events.map(event => (
                                <div
                                  key={event.id}
                                  className={`text-xs p-1 rounded mb-1 truncate ${getEventColorClass(event.color)}`}
                                >
                                  {event.title}
                                </div>
                              ))}
                            </div>
                          )
                        })}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {viewMode === 'day' && (
              <Card>
                <CardContent className="p-0">
                  <div className="grid grid-cols-2 border-b">
                    <div className="p-4 font-medium text-muted-foreground">Hora</div>
                    <div className="p-4 font-medium text-muted-foreground">Eventos</div>
                  </div>
                  <div className="grid grid-cols-2">
                    {dayHours.map(hour => {
                      const events = getEventsForHour(hour)
                      return (
                        <div key={hour} className="contents">
                          <div className="p-4 text-sm text-muted-foreground border-b">
                            {hour}:00
                          </div>
                          <div className="p-4 border-b">
                            {events.length > 0 ? (
                              <div className="space-y-2">
                                {events.map(event => (
                                  <div
                                    key={event.id}
                                    className={`p-3 rounded-lg border-l-4 ${getEventColorClass(event.color)}`}
                                  >
                                    <div className="flex items-center gap-2 mb-1">
                                      {getTypeIcon(event.type)}
                                      <span className="font-medium">{event.title}</span>
                                      <Badge className={`text-xs ${getPriorityColor(event.priority)}`}>
                                        {getPriorityText(event.priority)}
                                      </Badge>
                                    </div>
                                    {event.client && (
                                      <div className="text-sm text-muted-foreground">
                                        Cliente: {event.client}
                                      </div>
                                    )}
                                    {event.description && (
                                      <div className="text-sm text-muted-foreground">
                                        {event.description}
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="text-sm text-muted-foreground">Sin eventos</div>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="eventos" className="space-y-4">
            <div className="grid gap-4">
              {events.map((event) => (
                <Card key={event.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        {getTypeIcon(event.type)}
                        <div>
                          <CardTitle className="text-lg">{event.title}</CardTitle>
                          <CardDescription>
                            {event.client && `${event.client} • `}
                            {event.location && `${event.location}`}
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={`text-xs ${getPriorityColor(event.priority)}`}>
                          {getPriorityText(event.priority)}
                        </Badge>
                        <Badge className={`text-xs ${getStatusColor(event.status)}`}>
                          {getStatusText(event.status)}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>{new Date(event.date).toLocaleDateString('es-ES')}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>{event.time} - {event.duration}</span>
                      </div>
                    </div>
                    
                    {event.description && (
                      <p className="text-sm text-muted-foreground mb-4">{event.description}</p>
                    )}

                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" className="gap-2">
                        <Edit className="h-4 w-4" />
                        Editar
                      </Button>
                      <Button size="sm" variant="outline" className="gap-2">
                        <Trash2 className="h-4 w-4" />
                        Eliminar
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="tareas" className="space-y-4">
            <div className="grid gap-4">
              {tasks.map((task) => (
                <Card key={task.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <Checkbox 
                          checked={task.status === 'completada'}
                          className="mt-1"
                        />
                        <div>
                          <CardTitle className={`text-lg ${task.status === 'completada' ? 'line-through text-muted-foreground' : ''}`}>
                            {task.title}
                          </CardTitle>
                          <CardDescription>
                            {task.client && `${task.client} • `}
                            Vence: {new Date(task.dueDate).toLocaleDateString('es-ES')}
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={`text-xs ${getPriorityColor(task.priority)}`}>
                          {getPriorityText(task.priority)}
                        </Badge>
                        <Badge className={`text-xs ${getStatusColor(task.status)}`}>
                          {getStatusText(task.status)}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {task.description && (
                      <p className="text-sm text-muted-foreground mb-4">{task.description}</p>
                    )}

                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" className="gap-2">
                        <Edit className="h-4 w-4" />
                        Editar
                      </Button>
                      <Button size="sm" variant="outline" className="gap-2">
                        <Trash2 className="h-4 w-4" />
                        Eliminar
                      </Button>
                      {task.status !== 'completada' && (
                        <Button size="sm" variant="outline" className="gap-2">
                          <CheckCircle className="h-4 w-4" />
                          Completar
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </Main>
    </>
  )
}

export default Calendario
