import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { ThemeToggle } from '@/components/theme-toggle'
import { FullscreenToggle } from '@/components/fullscreen-toggle'
import { 
  FileText, 
  Upload, 
  Search as SearchIcon, 
  Filter,
  Download,
  Eye,
  Trash2,
  Plus,
  File,
  CheckCircle,
  Clock,
  AlertCircle
} from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Checkbox } from '@/components/ui/checkbox'
import { Progress } from '@/components/ui/progress'
import { useDocuments, useCreateDocument, useDeleteDocument } from './hooks'
import { useClients } from '@/features/clients/hooks'
import { toast } from 'sonner'

// Los datos ahora vienen de la API

const documentTypes = {
  INCOME_VERIFICATION: 'Verificación de Ingresos',
  BANK_STATEMENTS: 'Estados de Cuenta',
  TAX_RETURNS: 'Declaración de Renta',
  OTHER: 'Otros',
}

const statusColors = {
  UPLOADED: 'bg-green-100 text-green-800',
  PENDING: 'bg-yellow-100 text-yellow-800',
  ERROR: 'bg-red-100 text-red-800',
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export function Documents() {
  const [search, setSearch] = useState('')
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false)
  const [filterType, setFilterType] = useState<'ALL' | 'INCOME_VERIFICATION' | 'BANK_STATEMENTS' | 'TAX_RETURNS' | 'OTHER'>('ALL')
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'UPLOADED' | 'PENDING'>('ALL')
  const [filterClient, setFilterClient] = useState<'ALL' | string>('ALL')
  const [selectedDocuments, setSelectedDocuments] = useState<string[]>([])
  const [uploadFormData, setUploadFormData] = useState({
    file: null as File | null,
    documentType: 'INCOME_VERIFICATION',
    clientId: '',
    notes: '',
  })

  // Obtener datos de la API
  const { data: documents = [], isLoading: loadingDocuments } = useDocuments()
  const { data: clients = [] } = useClients()
  const createDocument = useCreateDocument()
  const deleteDocument = useDeleteDocument()

  // Mapear documentos de la API al formato esperado
  const mappedDocuments = documents.map((doc: any) => {
    const client = clients.find((c: any) => c.id === doc.clientId)
    return {
      id: doc.id,
      name: doc.name || 'Sin nombre',
      type: doc.type || 'OTHER',
      size: doc.fileSize || 0,
      uploadedAt: doc.uploadedAt ? new Date(doc.uploadedAt) : new Date(doc.createdAt),
      status: doc.status || 'PENDING',
      clientId: doc.clientId || '',
      clientName: client?.name || 'Cliente desconocido',
      isRequired: doc.isRequired || false,
      url: doc.url || doc.fileUrl || undefined,
    }
  })

  // Handlers para acciones de documentos
  const handleViewDocument = (document: any) => {
    // Abrir documento en nueva pestaña si tiene URL
    if (document.url) {
      window.open(document.url, '_blank')
      toast.success('Abriendo documento...')
    } else {
      toast.info('El documento no tiene una URL disponible')
    }
  }

  const handleDownloadDocument = (document: any) => {
    // Descargar documento si tiene URL
    if (document.url) {
      const link = document.createElement('a')
      link.href = document.url
      link.download = document.name
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      toast.success('Descargando documento...')
    } else {
      toast.error('El documento no tiene una URL disponible para descargar')
    }
  }

  const handleDeleteDocument = async (documentId: string) => {
    if (confirm('¿Estás seguro de que quieres eliminar este documento?')) {
      try {
        await deleteDocument.mutateAsync(documentId)
        toast.success('Documento eliminado con éxito')
      } catch (error: any) {
        toast.error(error?.message || 'Error al eliminar el documento')
      }
    }
  }

  const filteredDocuments = mappedDocuments.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(search.toLowerCase()) ||
                         doc.clientName.toLowerCase().includes(search.toLowerCase())
    const matchesType = filterType === 'ALL' || doc.type === filterType
    const matchesStatus = filterStatus === 'ALL' || doc.status === filterStatus
    const matchesClient = filterClient === 'ALL' || doc.clientId === filterClient
    return matchesSearch && matchesType && matchesStatus && matchesClient
  })

  const handleSelectDocument = (documentId: string) => {
    setSelectedDocuments(prev => 
      prev.includes(documentId) 
        ? prev.filter(id => id !== documentId)
        : [...prev, documentId]
    )
  }

  const handleSelectAll = () => {
    if (selectedDocuments.length === filteredDocuments.length) {
      setSelectedDocuments([])
    } else {
      setSelectedDocuments(filteredDocuments.map(doc => doc.id))
    }
  }

  const handleUploadFormChange = (field: string, value: string | File | null) => {
    setUploadFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleUploadSubmit = async () => {
    if (!uploadFormData.file || !uploadFormData.clientId) {
      alert('Por favor, selecciona un archivo y un cliente')
      return
    }

    try {
      await createDocument.mutateAsync({
        name: uploadFormData.file.name,
        type: uploadFormData.documentType as any,
        fileSize: uploadFormData.file.size,
        clientId: uploadFormData.clientId,
        isRequired: false,
      })

      // Resetear formulario
      setUploadFormData({
        file: null,
        documentType: 'INCOME_VERIFICATION',
        clientId: '',
        notes: '',
      })
      
      setIsUploadModalOpen(false)
      alert('Documento subido exitosamente')
    } catch (error) {
      console.error('Error al subir documento:', error)
      alert('Error al subir el documento')
    }
  }

  const totalSize = mappedDocuments.reduce((sum, doc) => sum + doc.size, 0)
  const uploadedCount = mappedDocuments.filter(doc => doc.status === 'UPLOADED').length
  const pendingCount = mappedDocuments.filter(doc => doc.status === 'PENDING').length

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
        <div className='mb-6 flex items-center justify-between'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>Gestión de Documentos</h1>
            <p className='text-muted-foreground'>
              Administra y organiza todos los documentos de clientes e hipotecas
            </p>
          </div>
          <Button onClick={() => setIsUploadModalOpen(true)} className='gap-2'>
            <Plus className='h-4 w-4' />
            Subir Documento
          </Button>
        </div>

        {/* Estadísticas */}
        <div className='grid gap-4 md:grid-cols-4 mb-6'>
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Total Documentos
              </CardTitle>
              <FileText className='text-muted-foreground h-4 w-4' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>{mappedDocuments.length}</div>
              <p className='text-muted-foreground text-xs'>
                Documentos en el sistema
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Subidos
              </CardTitle>
              <CheckCircle className='text-muted-foreground h-4 w-4' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold text-green-600'>{uploadedCount}</div>
              <p className='text-muted-foreground text-xs'>
                Documentos procesados
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Pendientes
              </CardTitle>
              <Clock className='text-muted-foreground h-4 w-4' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold text-yellow-600'>{pendingCount}</div>
              <p className='text-muted-foreground text-xs'>
                Requieren atención
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Tamaño Total
              </CardTitle>
              <File className='text-muted-foreground h-4 w-4' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>{formatFileSize(totalSize)}</div>
              <p className='text-muted-foreground text-xs'>
                Almacenamiento usado
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filtros y búsqueda */}
        <Card className='mb-6'>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Filter className='h-4 w-4' />
              Filtros y Búsqueda
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='grid gap-4 md:grid-cols-5'>
              <div className='space-y-2'>
                <Label htmlFor='search'>Buscar</Label>
                <div className='relative'>
                  <SearchIcon className='absolute left-2 top-2.5 h-4 w-4 text-muted-foreground' />
                  <Input
                    id='search'
                    placeholder='Buscar documentos...'
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className='pl-8'
                  />
                </div>
              </div>
              <div className='space-y-2'>
                <Label htmlFor='type-filter'>Tipo de Documento</Label>
                <Select value={filterType} onValueChange={(value: any) => setFilterType(value)}>
                  <SelectTrigger>
                    <SelectValue placeholder='Seleccionar tipo' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='ALL'>Todos los tipos</SelectItem>
                    <SelectItem value='INCOME_VERIFICATION'>Verificación de Ingresos</SelectItem>
                    <SelectItem value='BANK_STATEMENTS'>Estados de Cuenta</SelectItem>
                    <SelectItem value='TAX_RETURNS'>Declaración de Renta</SelectItem>
                    <SelectItem value='OTHER'>Otros</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className='space-y-2'>
                <Label htmlFor='client-filter'>Cliente</Label>
                <Select value={filterClient} onValueChange={(value: any) => setFilterClient(value)}>
                  <SelectTrigger>
                    <SelectValue placeholder='Seleccionar cliente' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='ALL'>Todos los clientes</SelectItem>
                    {clients.map((client: any) => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.firstName} {client.lastName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className='space-y-2'>
                <Label htmlFor='status-filter'>Estado</Label>
                <Select value={filterStatus} onValueChange={(value: any) => setFilterStatus(value)}>
                  <SelectTrigger>
                    <SelectValue placeholder='Seleccionar estado' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='ALL'>Todos los estados</SelectItem>
                    <SelectItem value='UPLOADED'>Subidos</SelectItem>
                    <SelectItem value='PENDING'>Pendientes</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className='space-y-2'>
                <Label>Acciones</Label>
                <div className='flex gap-2'>
                  <Button variant='outline' onClick={() => setSelectedDocuments([])}>
                    Limpiar Selección
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabla de documentos */}
        <Card>
          <CardHeader>
            <div className='flex items-center justify-between'>
              <div>
                <CardTitle>Documentos</CardTitle>
                <CardDescription>
                  Lista de todos los documentos en el sistema
                </CardDescription>
              </div>
              <div className='flex items-center gap-2'>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={handleSelectAll}
                >
                  {selectedDocuments.length === filteredDocuments.length ? 'Deseleccionar Todo' : 'Seleccionar Todo'}
                </Button>
                {selectedDocuments.length > 0 && (
                  <Button variant='destructive' size='sm'>
                    <Trash2 className='h-4 w-4 mr-2' />
                    Eliminar ({selectedDocuments.length})
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className='w-12'>
                    <Checkbox
                      checked={selectedDocuments.length === filteredDocuments.length && filteredDocuments.length > 0}
                      onCheckedChange={handleSelectAll}
                    />
                  </TableHead>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Tamaño</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead className='text-right'>Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDocuments.map((document) => (
                  <TableRow key={document.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedDocuments.includes(document.id)}
                        onCheckedChange={() => handleSelectDocument(document.id)}
                      />
                    </TableCell>
                    <TableCell className='font-medium'>
                      <div className='flex items-center gap-2'>
                        <FileText className='h-4 w-4 text-muted-foreground' />
                        {document.name}
                        {document.isRequired && (
                          <Badge variant='destructive' className='text-xs'>
                            Requerido
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant='outline'>
                        {documentTypes[document.type as keyof typeof documentTypes]}
                      </Badge>
                    </TableCell>
                    <TableCell>{document.clientName}</TableCell>
                    <TableCell>{formatFileSize(document.size)}</TableCell>
                    <TableCell>
                      <Badge className={statusColors[document.status as keyof typeof statusColors]}>
                        {document.status === 'UPLOADED' ? 'Subido' : 'Pendiente'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {document.uploadedAt.toLocaleDateString('es-ES')}
                    </TableCell>
                    <TableCell className='text-right'>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant='ghost' className='h-8 w-8 p-0'>
                            <span className='sr-only'>Abrir menú</span>
                            <span className='h-4 w-4'>⋮</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align='end'>
                          <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => handleViewDocument(document)}>
                            <Eye className='mr-2 h-4 w-4' />
                            Ver
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDownloadDocument(document)}>
                            <Download className='mr-2 h-4 w-4' />
                            Descargar
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            className='text-red-600'
                            onClick={() => handleDeleteDocument(document.id)}
                          >
                            <Trash2 className='mr-2 h-4 w-4' />
                            Eliminar
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Modal de subida de documentos */}
        <Dialog open={isUploadModalOpen} onOpenChange={setIsUploadModalOpen}>
          <DialogContent className='sm:max-w-[425px]'>
            <DialogHeader>
              <DialogTitle>Subir Nuevo Documento</DialogTitle>
              <DialogDescription>
                Selecciona un archivo y asócialo a un cliente.
              </DialogDescription>
            </DialogHeader>
            <div className='grid gap-4 py-4'>
              <div className='space-y-2'>
                <Label htmlFor='file'>Archivo</Label>
                <Input 
                  id='file' 
                  type='file' 
                  onChange={(e) => handleUploadFormChange('file', e.target.files?.[0] || null)}
                />
              </div>
              <div className='space-y-2'>
                <Label htmlFor='document-type'>Tipo de Documento</Label>
                <Select 
                  value={uploadFormData.documentType} 
                  onValueChange={(value) => handleUploadFormChange('documentType', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder='Seleccionar tipo' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='INCOME_VERIFICATION'>Verificación de Ingresos</SelectItem>
                    <SelectItem value='BANK_STATEMENTS'>Estados de Cuenta</SelectItem>
                    <SelectItem value='TAX_RETURNS'>Declaración de Renta</SelectItem>
                    <SelectItem value='OTHER'>Otros</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className='space-y-2'>
                <Label htmlFor='client-select'>Cliente</Label>
                <Select 
                  value={uploadFormData.clientId} 
                  onValueChange={(value) => handleUploadFormChange('clientId', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder='Seleccionar cliente' />
                  </SelectTrigger>
                  <SelectContent>
                    {clients.map((client: any) => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.firstName} {client.lastName} - {client.email || 'Sin email'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className='space-y-2'>
                <Label htmlFor='notes'>Notas</Label>
                <Textarea 
                  id='notes' 
                  placeholder='Notas adicionales...'
                  value={uploadFormData.notes}
                  onChange={(e) => handleUploadFormChange('notes', e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant='outline' onClick={() => setIsUploadModalOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleUploadSubmit}>
                Subir Documento
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}