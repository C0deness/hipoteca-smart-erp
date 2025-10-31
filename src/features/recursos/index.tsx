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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { UnifiedHeader } from '@/components/layout/unified-header'
import { Main } from '@/components/layout/main'
import { ResourceCard } from './components/resource-card'
import {
  FileText,
  BookOpen,
  Presentation,
  Video,
  Image,
  Plus,
  Search,
  Filter,
} from 'lucide-react'

// Datos de ejemplo para recursos
const mockResources = [
  {
    id: 1,
    title: 'Guía Completa de Hipotecas',
    description: 'Documento detallado sobre tipos de hipotecas, requisitos y procesos',
    category: 'Documentación',
    date: '2024-01-10',
    status: 'vigente',
    icon: FileText,
    documentUrl: 'https://example.com/guia-hipotecas.pdf',
    downloadUrl: 'https://example.com/guia-hipotecas.pdf',
    fileType: 'pdf' as const,
    pages: 45,
  },
  {
    id: 2,
    title: 'Presentación: Nuevos Productos',
    description: 'Presentación de los nuevos productos hipotecarios disponibles',
    category: 'Marketing',
    date: '2024-01-12',
    status: 'actualizada',
    icon: Presentation,
    documentUrl: 'https://example.com/presentacion-productos.pptx',
    downloadUrl: 'https://example.com/presentacion-productos.pptx',
    fileType: 'pptx' as const,
    items: 15,
  },
  {
    id: 3,
    title: 'Manual de Procedimientos',
    description: 'Manual completo de procedimientos internos para gestión de hipotecas',
    category: 'Interno',
    date: '2024-01-05',
    status: 'vigente',
    icon: BookOpen,
    documentUrl: 'https://example.com/manual-procedimientos.pdf',
    downloadUrl: 'https://example.com/manual-procedimientos.pdf',
    fileType: 'pdf' as const,
    pages: 120,
  },
  {
    id: 4,
    title: 'Videos de Capacitación',
    description: 'Colección de videos para capacitación del equipo',
    category: 'Capacitación',
    date: '2024-01-08',
    status: 'disponible',
    icon: Video,
    externalUrl: 'https://example.com/videos-capacitacion',
    items: 8,
  },
  {
    id: 5,
    title: 'Plantillas de Documentos',
    description: 'Plantillas para contratos, formularios y documentación estándar',
    category: 'Plantillas',
    date: '2024-01-15',
    status: 'vigente',
    icon: FileText,
    documentUrl: 'https://example.com/plantillas.docx',
    downloadUrl: 'https://example.com/plantillas.docx',
    fileType: 'docx' as const,
    items: 12,
  },
  {
    id: 6,
    title: 'Material Gráfico',
    description: 'Logos, imágenes y material gráfico para uso comercial',
    category: 'Marketing',
    date: '2024-01-11',
    status: 'disponible',
    icon: Image,
    externalUrl: 'https://example.com/material-grafico',
    items: 25,
  },
]

const categories = ['Todas', 'Documentación', 'Marketing', 'Interno', 'Capacitación', 'Plantillas']

export function RecursosPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('Todas')

  const filteredResources = mockResources.filter((resource) => {
    const matchesSearch =
      resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory =
      selectedCategory === 'Todas' || resource.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  return (
    <>
      <UnifiedHeader />

      <Main>
        <div className='mb-6 flex items-center justify-between'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>Recursos</h1>
            <p className='text-muted-foreground'>
              Accede a documentos, plantillas y materiales de trabajo
            </p>
          </div>
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Nuevo Recurso
          </Button>
        </div>

        <Tabs defaultValue="todos" className="w-full">
          <div className='w-full overflow-x-auto pb-2'>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="todos">Todos</TabsTrigger>
              <TabsTrigger value="documentos">Documentos</TabsTrigger>
              <TabsTrigger value="multimedia">Multimedia</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="todos" className="space-y-4">
            {/* Barra de búsqueda y filtros */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Buscar recursos..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-muted-foreground" />
                    <div className="flex gap-2 flex-wrap">
                      {categories.map((category) => (
                        <Button
                          key={category}
                          variant={selectedCategory === category ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setSelectedCategory(category)}
                        >
                          {category}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Grid de recursos */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredResources.length > 0 ? (
                filteredResources.map((resource) => (
                  <ResourceCard
                    key={resource.id}
                    {...resource}
                  />
                ))
              ) : (
                <Card className="col-span-full">
                  <CardContent className="pt-6">
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">
                        No se encontraron recursos con los filtros seleccionados
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="documentos" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {mockResources
                .filter((r) => r.fileType === 'pdf' || r.fileType === 'docx' || r.fileType === 'pptx')
                .map((resource) => (
                  <ResourceCard key={resource.id} {...resource} />
                ))}
            </div>
          </TabsContent>

          <TabsContent value="multimedia" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {mockResources
                .filter((r) => r.icon === Video || r.icon === Image)
                .map((resource) => (
                  <ResourceCard key={resource.id} {...resource} />
                ))}
            </div>
          </TabsContent>
        </Tabs>
      </Main>
    </>
  )
}

