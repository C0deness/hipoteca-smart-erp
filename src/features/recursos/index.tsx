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

// Los recursos ahora vienen de la API (pendiente de implementar endpoint)
const categories = ['Todas', 'Documentación', 'Marketing', 'Interno', 'Capacitación', 'Plantillas']

export function RecursosPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('Todas')

  // Por ahora no hay endpoint de recursos, usar array vacío
  const mockResources: any[] = []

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

