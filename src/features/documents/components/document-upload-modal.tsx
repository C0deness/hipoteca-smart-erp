import { useState } from 'react'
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
import { 
  Upload, 
  File, 
  X, 
  CheckCircle,
  AlertCircle,
  FileText,
  Image,
  FileSpreadsheet,
  FilePdf
} from 'lucide-react'

const documentUploadSchema = z.object({
  clientId: z.string().min(1, 'Debe seleccionar un cliente'),
  type: z.enum(['INCOME_VERIFICATION', 'BANK_STATEMENTS', 'TAX_RETURNS', 'OTHER']),
  isRequired: z.boolean(),
  description: z.string().optional(),
})

type DocumentUploadFormValues = z.infer<typeof documentUploadSchema>

interface DocumentUploadModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

// Clientes de ejemplo para el select
const mockClients = [
  { id: 'CLI-001', name: 'María González', email: 'maria.gonzalez@email.com' },
  { id: 'CLI-002', name: 'Carlos Rodríguez', email: 'carlos.rodriguez@email.com' },
  { id: 'CLI-003', name: 'Ana Martín', email: 'ana.martin@email.com' },
]

export function DocumentUploadModal({ open, onOpenChange }: DocumentUploadModalProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [dragActive, setDragActive] = useState(false)

  const form = useForm<DocumentUploadFormValues>({
    resolver: zodResolver(documentUploadSchema),
    defaultValues: {
      clientId: '',
      type: 'OTHER',
      isRequired: false,
      description: '',
    },
  })

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const files = Array.from(e.dataTransfer.files)
      setSelectedFiles(prev => [...prev, ...files])
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files)
      setSelectedFiles(prev => [...prev, ...files])
    }
  }

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index))
  }

  const getFileIcon = (file: File) => {
    if (file.type.includes('pdf')) return <FilePdf className='h-4 w-4 text-red-600' />
    if (file.type.includes('image')) return <Image className='h-4 w-4 text-blue-600' />
    if (file.type.includes('spreadsheet') || file.type.includes('excel')) return <FileSpreadsheet className='h-4 w-4 text-green-600' />
    return <File className='h-4 w-4 text-gray-600' />
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const onSubmit = async (values: DocumentUploadFormValues) => {
    if (selectedFiles.length === 0) {
      alert('Por favor selecciona al menos un archivo')
      return
    }

    setIsLoading(true)
    
    try {
      // Simular subida de archivos
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      console.log('Datos del documento:', values)
      console.log('Archivos seleccionados:', selectedFiles)
      
      // Aquí iría la lógica para subir los archivos
      alert(`${selectedFiles.length} archivo(s) subido(s) correctamente`)
      
      onOpenChange(false)
      form.reset()
      setSelectedFiles([])
    } catch (error) {
      console.error('Error al subir documentos:', error)
      alert('Error al subir los documentos')
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    onOpenChange(false)
    form.reset()
    setSelectedFiles([])
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className='sm:max-w-[600px] max-h-[90vh] overflow-y-auto'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2'>
            <Upload className='h-5 w-5' />
            Subir Documentos
          </DialogTitle>
          <DialogDescription>
            Selecciona los archivos y completa la información para subir documentos al sistema.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
            {/* Información del documento */}
            <div className='space-y-4'>
              <h3 className='text-base font-medium'>Información del Documento</h3>
              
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
                        {mockClients.map((client) => (
                          <SelectItem key={client.id} value={client.id}>
                            {client.name} - {client.email}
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
                name='type'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de Documento *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder='Selecciona un tipo' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value='INCOME_VERIFICATION'>Verificación de Ingresos</SelectItem>
                        <SelectItem value='BANK_STATEMENTS'>Extractos Bancarios</SelectItem>
                        <SelectItem value='TAX_RETURNS'>Declaraciones de Renta</SelectItem>
                        <SelectItem value='OTHER'>Otros</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='isRequired'
                render={({ field }) => (
                  <FormItem className='flex flex-row items-center space-x-3 space-y-0'>
                    <FormControl>
                      <input
                        type='checkbox'
                        checked={field.value}
                        onChange={field.onChange}
                        className='rounded border-gray-300'
                      />
                    </FormControl>
                    <div className='space-y-1 leading-none'>
                      <FormLabel>Documento Requerido</FormLabel>
                      <FormDescription>
                        Marca si este documento es obligatorio para el proceso
                      </FormDescription>
                    </div>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='description'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descripción</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder='Descripción adicional del documento...'
                        className='resize-none'
                        rows={3}
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Zona de subida de archivos */}
            <div className='space-y-4'>
              <h3 className='text-base font-medium'>Archivos</h3>
              
              <div
                className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                  dragActive 
                    ? 'border-primary bg-primary/5' 
                    : 'border-gray-300 hover:border-gray-400'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <Upload className='h-12 w-12 mx-auto text-gray-400 mb-4' />
                <p className='text-lg font-medium mb-2'>
                  Arrastra archivos aquí o haz clic para seleccionar
                </p>
                <p className='text-sm text-gray-500 mb-4'>
                  PDF, DOC, DOCX, XLS, XLSX, JPG, PNG (máx. 10MB por archivo)
                </p>
                <input
                  type='file'
                  multiple
                  onChange={handleFileSelect}
                  className='hidden'
                  id='file-upload'
                  accept='.pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png'
                />
                <label
                  htmlFor='file-upload'
                  className='cursor-pointer inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50'
                >
                  Seleccionar Archivos
                </label>
              </div>

              {/* Lista de archivos seleccionados */}
              {selectedFiles.length > 0 && (
                <Card>
                  <CardHeader className='pb-3'>
                    <CardTitle className='text-sm'>Archivos Seleccionados ({selectedFiles.length})</CardTitle>
                  </CardHeader>
                  <CardContent className='space-y-2'>
                    {selectedFiles.map((file, index) => (
                      <div key={index} className='flex items-center justify-between p-2 border rounded'>
                        <div className='flex items-center gap-2'>
                          {getFileIcon(file)}
                          <div>
                            <p className='text-sm font-medium'>{file.name}</p>
                            <p className='text-xs text-gray-500'>{formatFileSize(file.size)}</p>
                          </div>
                        </div>
                        <Button
                          type='button'
                          variant='ghost'
                          size='sm'
                          onClick={() => removeFile(index)}
                        >
                          <X className='h-4 w-4' />
                        </Button>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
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
              <Button 
                type='submit' 
                disabled={isLoading || selectedFiles.length === 0}
              >
                {isLoading ? 'Subiendo...' : `Subir ${selectedFiles.length} archivo(s)`}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
