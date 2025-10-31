import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Download, ExternalLink, FileText, Calendar } from 'lucide-react'

interface DocumentViewerProps {
  title: string
  description?: string
  documentUrl: string
  fileType: 'pdf' | 'pptx' | 'ppt' | 'docx' | 'doc'
  open: boolean
  onOpenChange: (open: boolean) => void
  downloadUrl?: string
  externalUrl?: string
}

export function DocumentViewer({
  title,
  description,
  documentUrl,
  fileType,
  open,
  onOpenChange,
  downloadUrl,
  externalUrl,
}: DocumentViewerProps) {
  const getViewerUrl = () => {
    if (fileType === 'pdf') {
      // Para PDFs, usar el visor nativo del navegador
      // Si el PDF está en un servidor externo, se puede usar directamente
      return documentUrl
    } else if (fileType === 'pptx' || fileType === 'ppt') {
      // Para PowerPoint, usar Office Online Viewer
      // Nota: Requiere que el archivo esté públicamente accesible
      return `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(documentUrl)}`
    } else if (fileType === 'docx' || fileType === 'doc') {
      // Para Word, usar Office Online Viewer
      return `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(documentUrl)}`
    }
    return documentUrl
  }

  const handleDownload = () => {
    if (downloadUrl) {
      window.open(downloadUrl, '_blank')
    } else {
      window.open(documentUrl, '_blank')
    }
  }

  const handleExternal = () => {
    if (externalUrl) {
      window.open(externalUrl, '_blank')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-7xl max-h-[95vh] w-full p-0" showCloseButton={true}>
        <DialogHeader className="px-6 pt-6 pb-4 border-b bg-muted/50">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <DialogTitle className="text-xl font-semibold">{title}</DialogTitle>
              {description && (
                <DialogDescription className="mt-2 text-sm text-muted-foreground">
                  {description}
                </DialogDescription>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {(downloadUrl || documentUrl) && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDownload}
                  className="gap-2"
                >
                  <Download className="h-4 w-4" />
                  Descargar
                </Button>
              )}
              {externalUrl && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleExternal}
                  className="gap-2"
                >
                  <ExternalLink className="h-4 w-4" />
                  Abrir en nueva pestaña
                </Button>
              )}
            </div>
          </div>
        </DialogHeader>
        <div className="relative w-full h-[calc(95vh-140px)] overflow-hidden bg-muted/30">
          <iframe
            src={getViewerUrl()}
            className="w-full h-full border-0"
            title={title}
            allow="fullscreen"
            loading="lazy"
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}

interface ResourceCardProps {
  id: number
  title: string
  description: string
  category: string
  date: string
  status: string
  icon: React.ComponentType<{ className?: string }>
  documentUrl?: string
  downloadUrl?: string
  externalUrl?: string
  fileType?: 'pdf' | 'pptx' | 'ppt' | 'docx' | 'doc'
  pages?: number
  items?: number
  iconColor?: string
}

export function ResourceCard({
  title,
  description,
  category,
  date,
  status,
  icon: IconComponent,
  documentUrl,
  downloadUrl,
  externalUrl,
  fileType = 'pdf',
  pages,
  items,
  iconColor = 'text-blue-600',
}: ResourceCardProps) {
  const [isViewerOpen, setIsViewerOpen] = useState(false)

  const handleView = () => {
    if (documentUrl) {
      setIsViewerOpen(true)
    } else if (downloadUrl) {
      // Si no hay visor pero hay descarga, descargar directamente
      handleDownload({ stopPropagation: () => {} } as React.MouseEvent)
    }
  }

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (downloadUrl) {
      window.open(downloadUrl, '_blank')
    } else if (documentUrl) {
      window.open(documentUrl, '_blank')
    }
  }

  const handleExternal = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (externalUrl) {
      window.open(externalUrl, '_blank')
    }
  }

  return (
    <>
      <Card
        className="hover:shadow-md transition-shadow cursor-pointer"
        onClick={handleView}
      >
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-2">
              <IconComponent className="h-5 w-5 text-muted-foreground" />
              <Badge variant="outline" className="text-xs">
                {category}
              </Badge>
            </div>
            <Badge className={`text-xs ${getStatusColor(status)}`}>
              {getStatusText(status)}
            </Badge>
          </div>
          <CardTitle className="text-lg">{title}</CardTitle>
          <CardDescription className="text-sm">
            {description}
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
            <div className="flex items-center space-x-1">
              <Calendar className="h-4 w-4" />
              <span>{new Date(date).toLocaleDateString('es-ES')}</span>
            </div>
            {pages && (
              <div className="flex items-center space-x-1">
                <FileText className="h-4 w-4" />
                <span>{pages} páginas</span>
              </div>
            )}
            {items && (
              <div className="flex items-center space-x-1">
                <FileText className="h-4 w-4" />
                <span>{items} elementos</span>
              </div>
            )}
          </div>
          <div className="flex space-x-2">
            {documentUrl && (
              <Button
                size="sm"
                variant="outline"
                className="flex-1"
                onClick={handleView}
              >
                <FileText className="h-4 w-4 mr-2" />
                Ver
              </Button>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={handleDownload}
              className="flex-1"
            >
              <Download className="h-4 w-4 mr-2" />
              Descargar
            </Button>
            {externalUrl && (
              <Button size="sm" variant="ghost" onClick={handleExternal}>
                <ExternalLink className="h-4 w-4" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {documentUrl && (
        <DocumentViewer
          title={title}
          description={description}
          documentUrl={documentUrl}
          fileType={fileType}
          open={isViewerOpen}
          onOpenChange={setIsViewerOpen}
          downloadUrl={downloadUrl}
          externalUrl={externalUrl}
        />
      )}
    </>
  )
}

// Funciones auxiliares
const getStatusColor = (status: string) => {
  switch (status) {
    case 'vigente':
    case 'actualizada':
    case 'disponible':
      return 'bg-green-100 text-green-800'
    case 'pendiente':
      return 'bg-yellow-100 text-yellow-800'
    case 'obsoleta':
      return 'bg-red-100 text-red-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'vigente':
      return 'Vigente'
    case 'actualizada':
      return 'Actualizada'
    case 'disponible':
      return 'Disponible'
    case 'pendiente':
      return 'Pendiente'
    case 'obsoleta':
      return 'Obsoleta'
    default:
      return status
  }
}
