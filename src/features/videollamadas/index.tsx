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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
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
  Video,
  VideoOff,
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  Users,
  Calendar,
  Clock,
  Plus,
  ExternalLink,
  Copy,
  CheckCircle,
  AlertCircle,
  User,
  Building2
} from 'lucide-react'

// Datos de ejemplo para videollamadas
const mockMeetings = [
  {
    id: '1',
    title: 'Reunión con Cliente - María González',
    type: 'cliente',
    client: 'María González',
    clientEmail: 'maria.gonzalez@email.com',
    date: '2024-01-15',
    time: '10:00',
    duration: '60 min',
    status: 'programada',
    meetLink: 'https://meet.google.com/abc-defg-hij',
    description: 'Revisión de documentación hipotecaria'
  },
  {
    id: '2',
    title: 'Reunión de Equipo',
    type: 'equipo',
    participants: ['Carlos Rodríguez', 'Ana Martín', 'Luis García'],
    date: '2024-01-16',
    time: '14:00',
    duration: '90 min',
    status: 'en_curso',
    meetLink: 'https://meet.google.com/xyz-uvw-rst',
    description: 'Revisión semanal de objetivos'
  },
  {
    id: '3',
    title: 'Consulta con Cliente - Juan Pérez',
    type: 'cliente',
    client: 'Juan Pérez',
    clientEmail: 'juan.perez@email.com',
    date: '2024-01-17',
    time: '16:30',
    duration: '45 min',
    status: 'completada',
    meetLink: 'https://meet.google.com/mno-pqr-stu',
    description: 'Consulta sobre refinanciación'
  }
]

const mockUpcomingMeetings = [
  {
    id: '4',
    title: 'Presentación de Propuesta - Carmen López',
    type: 'cliente',
    client: 'Carmen López',
    date: '2024-01-18',
    time: '11:00',
    duration: '30 min'
  },
  {
    id: '5',
    title: 'Reunión de Coordinación',
    type: 'equipo',
    participants: ['Equipo de Ventas'],
    date: '2024-01-19',
    time: '09:00',
    duration: '60 min'
  }
]

const getStatusColor = (status: string) => {
  switch (status) {
    case 'programada':
      return 'bg-blue-100 text-blue-800 border-blue-200'
    case 'en_curso':
      return 'bg-green-100 text-green-800 border-green-200'
    case 'completada':
      return 'bg-gray-100 text-gray-800 border-gray-200'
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
    case 'en_curso':
      return 'En Curso'
    case 'completada':
      return 'Completada'
    case 'cancelada':
      return 'Cancelada'
    default:
      return 'Desconocido'
  }
}

export function Videollamadas() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [copiedLink, setCopiedLink] = useState<string | null>(null)

  const copyToClipboard = (text: string, meetingId: string) => {
    navigator.clipboard.writeText(text)
    setCopiedLink(meetingId)
    setTimeout(() => setCopiedLink(null), 2000)
  }

  const generateMeetLink = () => {
    const randomId = Math.random().toString(36).substring(2, 15)
    return `https://meet.google.com/${randomId}`
  }

  return (
    <>
      <UnifiedHeader />

      <Main>
        <div className='mb-6 flex items-center justify-between'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>Videollamadas</h1>
            <p className='text-muted-foreground'>
              Gestiona reuniones con clientes y equipo mediante videollamadas
            </p>
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Nueva Reunión
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Crear Nueva Reunión</DialogTitle>
                <DialogDescription>
                  Programa una nueva videollamada con cliente o equipo
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="title">Título de la Reunión</Label>
                  <Input id="title" placeholder="Ej: Reunión con Cliente" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="type">Tipo de Reunión</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cliente">Con Cliente</SelectItem>
                      <SelectItem value="equipo">Con Equipo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="date">Fecha</Label>
                  <Input id="date" type="date" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="time">Hora</Label>
                  <Input id="time" type="time" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="description">Descripción</Label>
                  <Textarea id="description" placeholder="Descripción de la reunión" />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={() => setIsCreateDialogOpen(false)}>
                  Crear Reunión
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Tabs defaultValue="reuniones" className="w-full">
          <div className='w-full overflow-x-auto pb-2'>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="reuniones">Reuniones</TabsTrigger>
              <TabsTrigger value="proximas">Próximas</TabsTrigger>
              <TabsTrigger value="historial">Historial</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="reuniones" className="space-y-4">
            <div className="grid gap-4">
              {mockMeetings.map((meeting) => (
                <Card key={meeting.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                          {meeting.type === 'cliente' ? (
                            <User className="h-5 w-5 text-muted-foreground" />
                          ) : (
                            <Users className="h-5 w-5 text-muted-foreground" />
                          )}
                        </div>
                        <div>
                          <CardTitle className="text-lg">{meeting.title}</CardTitle>
                          <CardDescription>
                            {meeting.type === 'cliente' ? meeting.client : 'Reunión de equipo'}
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={`text-xs ${getStatusColor(meeting.status)}`}>
                          {getStatusText(meeting.status)}
                        </Badge>
                        {meeting.status === 'en_curso' && (
                          <div className="flex items-center gap-1 text-green-600">
                            <div className="w-2 h-2 bg-green-600 rounded-full animate-pulse"></div>
                            <span className="text-xs">En vivo</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>{new Date(meeting.date).toLocaleDateString('es-ES')}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>{meeting.time} - {meeting.duration}</span>
                      </div>
                    </div>
                    
                    {meeting.description && (
                      <p className="text-sm text-muted-foreground mb-4">{meeting.description}</p>
                    )}

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline" className="gap-2">
                          <Video className="h-4 w-4" />
                          Unirse
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={() => copyToClipboard(meeting.meetLink, meeting.id)}
                          className="gap-2"
                        >
                          {copiedLink === meeting.id ? (
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                          {copiedLink === meeting.id ? 'Copiado' : 'Copiar'}
                        </Button>
                        <Button size="sm" variant="outline" asChild>
                          <a href={meeting.meetLink} target="_blank" rel="noopener noreferrer" className="gap-2">
                            <ExternalLink className="h-4 w-4" />
                            Abrir
                          </a>
                        </Button>
                      </div>
                      
                      {meeting.status === 'en_curso' && (
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="outline">
                            <Mic className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="outline">
                            <VideoOff className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="destructive">
                            <PhoneOff className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="proximas" className="space-y-4">
            <div className="grid gap-4">
              {mockUpcomingMeetings.map((meeting) => (
                <Card key={meeting.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                        {meeting.type === 'cliente' ? (
                          <User className="h-5 w-5 text-muted-foreground" />
                        ) : (
                          <Users className="h-5 w-5 text-muted-foreground" />
                        )}
                      </div>
                      <div>
                        <CardTitle className="text-lg">{meeting.title}</CardTitle>
                        <CardDescription>
                          {meeting.type === 'cliente' ? meeting.client : 'Reunión de equipo'}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>{new Date(meeting.date).toLocaleDateString('es-ES')}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>{meeting.time} - {meeting.duration}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" className="gap-2">
                        <Calendar className="h-4 w-4" />
                        Agendar Recordatorio
                      </Button>
                      <Button size="sm" variant="outline" className="gap-2">
                        <Video className="h-4 w-4" />
                        Crear Enlace
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="historial" className="space-y-4">
            <div className="grid gap-4">
              {mockMeetings.filter(m => m.status === 'completada').map((meeting) => (
                <Card key={meeting.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                          {meeting.type === 'cliente' ? (
                            <User className="h-5 w-5 text-muted-foreground" />
                          ) : (
                            <Users className="h-5 w-5 text-muted-foreground" />
                          )}
                        </div>
                        <div>
                          <CardTitle className="text-lg">{meeting.title}</CardTitle>
                          <CardDescription>
                            {meeting.type === 'cliente' ? meeting.client : 'Reunión de equipo'}
                          </CardDescription>
                        </div>
                      </div>
                      <Badge className={`text-xs ${getStatusColor(meeting.status)}`}>
                        {getStatusText(meeting.status)}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>{new Date(meeting.date).toLocaleDateString('es-ES')}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>{meeting.time} - {meeting.duration}</span>
                      </div>
                    </div>
                    
                    {meeting.description && (
                      <p className="text-sm text-muted-foreground mb-4">{meeting.description}</p>
                    )}

                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" className="gap-2">
                        <ExternalLink className="h-4 w-4" />
                        Ver Grabación
                      </Button>
                      <Button size="sm" variant="outline" className="gap-2">
                        <Copy className="h-4 w-4" />
                        Copiar Enlace
                      </Button>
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

