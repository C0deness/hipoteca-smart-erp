import React, { useMemo, useState, useEffect } from 'react'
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { UnifiedHeader } from '@/components/layout/unified-header'
import { Main } from '@/components/layout/main'
import { 
  Users, 
  Plus, 
  Search as SearchIcon, 
  Edit,
  Trash2,
  Eye,
  MoreHorizontal,
  UserPlus,
  Crown,
  Building2,
  X,
  Mail,
} from 'lucide-react'
import { useTeams, useCreateTeam, useDeleteTeam, useUpdateTeam, type TeamInput } from './hooks'
import { toast } from 'sonner'

export function Teams() {
  const [search, setSearch] = useState('')
  const [selectedTeam, setSelectedTeam] = useState<any | null>(null)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [isManageMembersDialogOpen, setIsManageMembersDialogOpen] = useState(false)
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'active' | 'inactive' | 'archived'>('ALL')
  
  const { data: teamsData = [], isLoading } = useTeams()
  const createTeam = useCreateTeam()
  const updateTeam = useUpdateTeam()
  const deleteTeam = useDeleteTeam()

  const filteredTeams = useMemo(() => {
    return teamsData.filter((team: any) => {
      const matchesSearch = 
        team.name?.toLowerCase().includes(search.toLowerCase()) ||
        team.description?.toLowerCase().includes(search.toLowerCase()) ||
        team.department?.toLowerCase().includes(search.toLowerCase())
      
      const matchesStatus = filterStatus === 'ALL' || team.status === filterStatus
      
      return matchesSearch && matchesStatus
    })
  }, [teamsData, search, filterStatus])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800'
      case 'inactive':
        return 'bg-gray-100 text-gray-800'
      case 'archived':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return 'Activo'
      case 'inactive':
        return 'Inactivo'
      case 'archived':
        return 'Archivado'
      default:
        return 'Desconocido'
    }
  }

  const handleCreateTeam = async (data: TeamInput) => {
    try {
      await createTeam.mutateAsync(data)
      toast.success('Equipo creado exitosamente')
      setIsCreateDialogOpen(false)
    } catch (error: any) {
      toast.error(error.message || 'Error al crear el equipo')
    }
  }

  const handleUpdateTeam = async (id: string, data: Partial<TeamInput>) => {
    try {
      await updateTeam.mutateAsync({ id, data })
      toast.success('Equipo actualizado exitosamente')
      setIsEditDialogOpen(false)
      setSelectedTeam(null)
    } catch (error: any) {
      toast.error(error.message || 'Error al actualizar el equipo')
    }
  }

  const handleDeleteTeam = async (id: string) => {
    if (!confirm('¿Estás seguro de que deseas eliminar este equipo?')) return
    
    try {
      await deleteTeam.mutateAsync(id)
      toast.success('Equipo eliminado exitosamente')
    } catch (error: any) {
      toast.error(error.message || 'Error al eliminar el equipo')
    }
  }

  return (
    <>
      <UnifiedHeader />
      <Main>
        <div className='mb-6 flex items-center justify-between'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>Gestión de Equipos</h1>
            <p className='text-muted-foreground'>
              Administra y gestiona los equipos de trabajo de tu organización
            </p>
          </div>
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <Plus className='h-4 w-4 mr-2' />
            Nuevo Equipo
          </Button>
        </div>

        {/* Filtros */}
        <Card className='mb-6'>
          <CardContent className='pt-6'>
            <div className='flex gap-4'>
              <div className='flex-1 relative'>
                <SearchIcon className='absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4' />
                <Input
                  placeholder='Buscar equipos...'
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className='pl-10'
                />
              </div>
              <Select value={filterStatus} onValueChange={(value: any) => setFilterStatus(value)}>
                <SelectTrigger className='w-[180px]'>
                  <SelectValue placeholder='Estado' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='ALL'>Todos</SelectItem>
                  <SelectItem value='active'>Activos</SelectItem>
                  <SelectItem value='inactive'>Inactivos</SelectItem>
                  <SelectItem value='archived'>Archivados</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Lista de equipos */}
        {isLoading ? (
          <Card>
            <CardContent className='pt-6'>
              <div className='text-center py-8'>Cargando equipos...</div>
            </CardContent>
          </Card>
        ) : filteredTeams.length === 0 ? (
          <Card>
            <CardContent className='pt-6'>
              <div className='text-center py-8'>
                <Users className='h-12 w-12 mx-auto text-muted-foreground mb-4' />
                <p className='text-muted-foreground'>No hay equipos disponibles</p>
                <Button 
                  className='mt-4' 
                  onClick={() => setIsCreateDialogOpen(true)}
                  variant='outline'
                >
                  <Plus className='h-4 w-4 mr-2' />
                  Crear primer equipo
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-3'>
            {filteredTeams.map((team: any) => (
              <Card key={team.id} className='hover:shadow-lg transition-shadow'>
                <CardHeader>
                  <div className='flex items-start justify-between'>
                    <div className='flex items-center gap-3'>
                      <Avatar>
                        <AvatarFallback>
                          <Building2 className='h-4 w-4' />
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <CardTitle className='text-lg'>{team.name}</CardTitle>
                        {team.department && (
                          <CardDescription className='mt-1'>{team.department}</CardDescription>
                        )}
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant='ghost' size='icon'>
                          <MoreHorizontal className='h-4 w-4' />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align='end'>
                        <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => {
                          setSelectedTeam(team)
                          setIsViewDialogOpen(true)
                        }}>
                          <Eye className='h-4 w-4 mr-2' />
                          Ver detalles
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => {
                          setSelectedTeam(team)
                          setIsManageMembersDialogOpen(true)
                        }}>
                          <UserPlus className='h-4 w-4 mr-2' />
                          Gestionar miembros
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => {
                          setSelectedTeam(team)
                          setIsEditDialogOpen(true)
                        }}>
                          <Edit className='h-4 w-4 mr-2' />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          onClick={() => handleDeleteTeam(team.id)}
                          className='text-red-600'
                        >
                          <Trash2 className='h-4 w-4 mr-2' />
                          Eliminar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <CardContent>
                  {team.description && (
                    <p className='text-sm text-muted-foreground mb-4 line-clamp-2'>
                      {team.description}
                    </p>
                  )}
                  <div className='space-y-2'>
                    {team.leader && (
                      <div className='flex items-center gap-2 text-sm'>
                        <Crown className='h-4 w-4 text-yellow-600' />
                        <span className='text-muted-foreground'>Líder:</span>
                        <span className='font-medium'>{team.leader.name || team.leader.email}</span>
                      </div>
                    )}
                    <div className='flex items-center gap-2 text-sm'>
                      <Users className='h-4 w-4 text-muted-foreground' />
                      <span className='text-muted-foreground'>Miembros:</span>
                      <span className='font-medium'>{team.members?.length || 0}</span>
                    </div>
                    <div className='flex items-center justify-between'>
                      <Badge className={getStatusColor(team.status || 'active')}>
                        {getStatusText(team.status || 'active')}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Dialog Crear Equipo */}
        <CreateTeamDialog
          open={isCreateDialogOpen}
          onOpenChange={setIsCreateDialogOpen}
          onSubmit={handleCreateTeam}
          isLoading={createTeam.isPending}
        />

        {/* Dialog Editar Equipo */}
        {selectedTeam && (
          <EditTeamDialog
            open={isEditDialogOpen}
            onOpenChange={setIsEditDialogOpen}
            team={selectedTeam}
            onSubmit={(data) => handleUpdateTeam(selectedTeam.id, data)}
            isLoading={updateTeam.isPending}
          />
        )}

        {/* Dialog Ver Equipo */}
        {selectedTeam && (
          <ViewTeamDialog
            open={isViewDialogOpen}
            onOpenChange={setIsViewDialogOpen}
            team={selectedTeam}
            onEdit={() => {
              setIsViewDialogOpen(false)
              setIsEditDialogOpen(true)
            }}
            onManageMembers={() => {
              setIsViewDialogOpen(false)
              setIsManageMembersDialogOpen(true)
            }}
          />
        )}

        {/* Dialog Gestionar Miembros */}
        {selectedTeam && (
          <ManageMembersDialog
            open={isManageMembersDialogOpen}
            onOpenChange={setIsManageMembersDialogOpen}
            team={selectedTeam}
            onUpdate={(updatedTeam) => {
              handleUpdateTeam(selectedTeam.id, updatedTeam)
            }}
            isLoading={updateTeam.isPending}
          />
        )}
      </Main>
    </>
  )
}

function CreateTeamDialog({
  open,
  onOpenChange,
  onSubmit,
  isLoading,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: TeamInput) => void
  isLoading: boolean
}) {
  const [formData, setFormData] = useState<TeamInput>({
    name: '',
    description: '',
    department: '',
    status: 'active',
    members: [],
    leader: undefined,
  })
  const [members, setMembers] = useState<Array<{
    id?: string
    name?: string
    email?: string
    role?: string
  }>>([])
  const [newMember, setNewMember] = useState({
    name: '',
    email: '',
    role: 'member',
  })
  const [showAddForm, setShowAddForm] = useState(false)

  const handleAddMember = () => {
    if (!newMember.name && !newMember.email) {
      toast.error('Por favor ingresa al menos el nombre o email del usuario')
      return
    }

    const memberToAdd = {
      id: `member-${Date.now()}`,
      name: newMember.name || undefined,
      email: newMember.email || undefined,
      role: newMember.role || 'member',
      joinedAt: new Date(),
    }

    // Verificar si el usuario ya está en el equipo
    const exists = members.some(
      (m) => m.email === newMember.email || (m.name === newMember.name && newMember.name)
    )
    
    if (exists) {
      toast.error('Este usuario ya está en el equipo')
      return
    }

    setMembers([...members, memberToAdd])
    setNewMember({ name: '', email: '', role: 'member' })
    setShowAddForm(false)
    toast.success('Usuario agregado al equipo')
  }

  const handleRemoveMember = (index: number) => {
    const updatedMembers = members.filter((_, i) => i !== index)
    setMembers(updatedMembers)
    toast.success('Usuario removido del equipo')
  }

  const handleSetAsLeader = (index: number) => {
    const member = members[index]
    if (member) {
      setFormData({
        ...formData,
        leader: {
          id: member.id,
          name: member.name,
          email: member.email,
        },
      })
      toast.success('Líder del equipo establecido')
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const teamData: TeamInput = {
      ...formData,
      members: members,
    }
    onSubmit(teamData)
    // Resetear formulario
    setFormData({
      name: '',
      description: '',
      department: '',
      status: 'active',
      members: [],
      leader: undefined,
    })
    setMembers([])
    setNewMember({ name: '', email: '', role: 'member' })
    setShowAddForm(false)
  }

  useEffect(() => {
    if (!open) {
      // Resetear cuando se cierra el diálogo
      setFormData({
        name: '',
        description: '',
        department: '',
        status: 'active',
        members: [],
        leader: undefined,
      })
      setMembers([])
      setNewMember({ name: '', email: '', role: 'member' })
      setShowAddForm(false)
    }
  }, [open])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-h-[90vh] overflow-y-auto'>
        <DialogHeader>
          <DialogTitle>Nuevo Equipo</DialogTitle>
          <DialogDescription>
            Crea un nuevo equipo de trabajo para tu organización
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className='space-y-4 py-4'>
            <div className='space-y-2'>
              <Label htmlFor='name'>Nombre del Equipo *</Label>
              <Input
                id='name'
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className='space-y-2'>
              <Label htmlFor='description'>Descripción</Label>
              <Textarea
                id='description'
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>
            <div className='space-y-2'>
              <Label htmlFor='department'>Departamento</Label>
              <Input
                id='department'
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              />
            </div>
            <div className='space-y-2'>
              <Label htmlFor='status'>Estado</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData({ ...formData, status: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='active'>Activo</SelectItem>
                  <SelectItem value='inactive'>Inactivo</SelectItem>
                  <SelectItem value='archived'>Archivado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Sección de Miembros */}
          <div className='border-t pt-4 space-y-4'>
            <div className='flex items-center justify-between'>
              <Label className='text-sm font-semibold flex items-center gap-2'>
                <Users className='h-4 w-4' />
                Miembros del Equipo ({members.length})
              </Label>
            </div>

            {/* Lista de miembros agregados */}
            {members.length > 0 && (
              <div className='space-y-2 max-h-40 overflow-y-auto border rounded-lg p-3'>
                {members.map((member, index) => (
                  <div
                    key={index}
                    className='flex items-center gap-3 p-2 border rounded-lg hover:bg-muted/50 transition-colors'
                  >
                    <Avatar className='h-8 w-8'>
                      <AvatarFallback>
                        {member.name?.charAt(0) || member.email?.charAt(0) || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div className='flex-1 min-w-0'>
                      <p className='text-sm font-medium truncate'>
                        {member.name || 'Sin nombre'}
                      </p>
                      {member.email && (
                        <p className='text-xs text-muted-foreground truncate flex items-center gap-1'>
                          <Mail className='h-3 w-3' />
                          {member.email}
                        </p>
                      )}
                      {member.role && (
                        <Badge variant='outline' className='mt-1 text-xs'>
                          {member.role}
                        </Badge>
                      )}
                    </div>
                    <div className='flex items-center gap-2'>
                      {formData.leader?.id !== member.id && (
                        <Button
                          variant='ghost'
                          size='sm'
                          onClick={() => handleSetAsLeader(index)}
                          title='Establecer como líder'
                        >
                          <Crown className='h-3 w-3 text-yellow-600' />
                        </Button>
                      )}
                      {formData.leader?.id === member.id && (
                        <Badge variant='outline' className='text-xs'>
                          <Crown className='h-3 w-3 mr-1 text-yellow-600' />
                          Líder
                        </Badge>
                      )}
                      <Button
                        variant='ghost'
                        size='sm'
                        onClick={() => handleRemoveMember(index)}
                        className='text-red-600 hover:text-red-700'
                      >
                        <X className='h-3 w-3' />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Formulario para agregar nuevo miembro */}
            {!showAddForm ? (
              <Button
                type='button'
                variant='outline'
                onClick={() => setShowAddForm(true)}
                className='w-full'
              >
                <UserPlus className='h-4 w-4 mr-2' />
                Agregar Miembro
              </Button>
            ) : (
              <div className='space-y-3 p-4 border rounded-lg bg-muted/30'>
                <div className='flex items-center justify-between mb-2'>
                  <Label className='text-sm font-semibold'>Nuevo Miembro</Label>
                  <Button
                    type='button'
                    variant='ghost'
                    size='sm'
                    onClick={() => {
                      setShowAddForm(false)
                      setNewMember({ name: '', email: '', role: 'member' })
                    }}
                  >
                    <X className='h-4 w-4' />
                  </Button>
                </div>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
                  <div className='space-y-2'>
                    <Label htmlFor='new-member-name'>Nombre</Label>
                    <Input
                      id='new-member-name'
                      placeholder='Nombre del usuario'
                      value={newMember.name}
                      onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                    />
                  </div>
                  <div className='space-y-2'>
                    <Label htmlFor='new-member-email'>Email</Label>
                    <Input
                      id='new-member-email'
                      type='email'
                      placeholder='email@ejemplo.com'
                      value={newMember.email}
                      onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                    />
                  </div>
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='new-member-role'>Rol</Label>
                  <Select
                    value={newMember.role}
                    onValueChange={(value) => setNewMember({ ...newMember, role: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='member'>Miembro</SelectItem>
                      <SelectItem value='admin'>Administrador</SelectItem>
                      <SelectItem value='coordinator'>Coordinador</SelectItem>
                      <SelectItem value='analyst'>Analista</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button type='button' onClick={handleAddMember} className='w-full'>
                  <Plus className='h-4 w-4 mr-2' />
                  Agregar al Equipo
                </Button>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button type='button' variant='outline' onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type='submit' disabled={isLoading}>
              {isLoading ? 'Creando...' : 'Crear Equipo'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function EditTeamDialog({
  open,
  onOpenChange,
  team,
  onSubmit,
  isLoading,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  team: any
  onSubmit: (data: Partial<TeamInput>) => void
  isLoading: boolean
}) {
  const [formData, setFormData] = useState<Partial<TeamInput>>({
    name: team.name || '',
    description: team.description || '',
    department: team.department || '',
    status: team.status || 'active',
  })

  useEffect(() => {
    if (team) {
      setFormData({
        name: team.name || '',
        description: team.description || '',
        department: team.department || '',
        status: team.status || 'active',
      })
    }
  }, [team])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar Equipo</DialogTitle>
          <DialogDescription>
            Modifica la información del equipo
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className='space-y-4 py-4'>
            <div className='space-y-2'>
              <Label htmlFor='edit-name'>Nombre del Equipo *</Label>
              <Input
                id='edit-name'
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className='space-y-2'>
              <Label htmlFor='edit-description'>Descripción</Label>
              <Textarea
                id='edit-description'
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>
            <div className='space-y-2'>
              <Label htmlFor='edit-department'>Departamento</Label>
              <Input
                id='edit-department'
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              />
            </div>
            <div className='space-y-2'>
              <Label htmlFor='edit-status'>Estado</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData({ ...formData, status: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='active'>Activo</SelectItem>
                  <SelectItem value='inactive'>Inactivo</SelectItem>
                  <SelectItem value='archived'>Archivado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type='button' variant='outline' onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type='submit' disabled={isLoading}>
              {isLoading ? 'Guardando...' : 'Guardar Cambios'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function ViewTeamDialog({
  open,
  onOpenChange,
  team,
  onEdit,
  onManageMembers,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  team: any
  onEdit: () => void
  onManageMembers: () => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-2xl'>
        <DialogHeader>
          <DialogTitle>{team.name}</DialogTitle>
          <DialogDescription>Información detallada del equipo</DialogDescription>
        </DialogHeader>
        <div className='space-y-4 py-4'>
          {team.description && (
            <div>
              <Label className='text-sm font-semibold'>Descripción</Label>
              <p className='text-sm text-muted-foreground mt-1'>{team.description}</p>
            </div>
          )}
          {team.department && (
            <div>
              <Label className='text-sm font-semibold'>Departamento</Label>
              <p className='text-sm text-muted-foreground mt-1'>{team.department}</p>
            </div>
          )}
          {team.leader && (
            <div>
              <Label className='text-sm font-semibold flex items-center gap-2'>
                <Crown className='h-4 w-4 text-yellow-600' />
                Líder del Equipo
              </Label>
              <p className='text-sm text-muted-foreground mt-1'>
                {team.leader.name || team.leader.email}
              </p>
            </div>
          )}
          <div>
            <Label className='text-sm font-semibold flex items-center gap-2'>
              <Users className='h-4 w-4' />
              Miembros ({team.members?.length || 0})
            </Label>
            {team.members && team.members.length > 0 ? (
              <div className='mt-2 space-y-2'>
                {team.members.map((member: any, index: number) => (
                  <div key={index} className='flex items-center gap-2 p-2 border rounded'>
                    <Avatar className='h-8 w-8'>
                      <AvatarFallback>
                        {member.name?.charAt(0) || member.email?.charAt(0) || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div className='flex-1'>
                      <p className='text-sm font-medium'>{member.name || member.email}</p>
                      {member.role && (
                        <p className='text-xs text-muted-foreground'>{member.role}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className='text-sm text-muted-foreground mt-1'>No hay miembros asignados</p>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button variant='outline' onClick={() => onOpenChange(false)}>
            Cerrar
          </Button>
          <Button variant='outline' onClick={onManageMembers}>
            <UserPlus className='h-4 w-4 mr-2' />
            Gestionar Miembros
          </Button>
          <Button onClick={onEdit}>
            <Edit className='h-4 w-4 mr-2' />
            Editar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function ManageMembersDialog({
  open,
  onOpenChange,
  team,
  onUpdate,
  isLoading,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  team: any
  onUpdate: (data: Partial<TeamInput>) => void
  isLoading: boolean
}) {
  const [members, setMembers] = useState<Array<{
    id?: string
    name?: string
    email?: string
    role?: string
  }>>(team.members || [])
  const [newMember, setNewMember] = useState({
    name: '',
    email: '',
    role: 'member',
  })
  const [showAddForm, setShowAddForm] = useState(false)

  useEffect(() => {
    if (team) {
      setMembers(team.members || [])
    }
  }, [team])

  const handleAddMember = () => {
    if (!newMember.name && !newMember.email) {
      toast.error('Por favor ingresa al menos el nombre o email del usuario')
      return
    }

    const memberToAdd = {
      id: `member-${Date.now()}`,
      name: newMember.name || undefined,
      email: newMember.email || undefined,
      role: newMember.role || 'member',
      joinedAt: new Date(),
    }

    // Verificar si el usuario ya está en el equipo
    const exists = members.some(
      (m) => m.email === newMember.email || (m.name === newMember.name && newMember.name)
    )
    
    if (exists) {
      toast.error('Este usuario ya está en el equipo')
      return
    }

    setMembers([...members, memberToAdd])
    setNewMember({ name: '', email: '', role: 'member' })
    setShowAddForm(false)
    toast.success('Usuario agregado al equipo')
  }

  const handleRemoveMember = (index: number) => {
    const updatedMembers = members.filter((_, i) => i !== index)
    setMembers(updatedMembers)
    toast.success('Usuario removido del equipo')
  }

  const handleUpdateLeader = (memberId: string) => {
    const member = members.find((m) => m.id === memberId)
    if (member) {
      const leader = {
        id: member.id,
        name: member.name,
        email: member.email,
      }
      onUpdate({ leader })
      toast.success('Líder del equipo actualizado')
    }
  }

  const handleSave = () => {
    onUpdate({ members })
    toast.success('Miembros del equipo actualizados')
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-3xl max-h-[90vh] overflow-y-auto'>
        <DialogHeader>
          <DialogTitle>Gestionar Miembros - {team.name}</DialogTitle>
          <DialogDescription>
            Agrega o quita miembros del equipo
          </DialogDescription>
        </DialogHeader>
        <div className='space-y-4 py-4'>
          {/* Lista de miembros actuales */}
          <div>
            <Label className='text-sm font-semibold flex items-center gap-2 mb-3'>
              <Users className='h-4 w-4' />
              Miembros del Equipo ({members.length})
            </Label>
            {members.length === 0 ? (
              <p className='text-sm text-muted-foreground py-4 text-center'>
                No hay miembros en el equipo
              </p>
            ) : (
              <div className='space-y-2 max-h-60 overflow-y-auto'>
                {members.map((member, index) => (
                  <div
                    key={index}
                    className='flex items-center gap-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors'
                  >
                    <Avatar className='h-10 w-10'>
                      <AvatarFallback>
                        {member.name?.charAt(0) || member.email?.charAt(0) || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div className='flex-1 min-w-0'>
                      <p className='text-sm font-medium truncate'>
                        {member.name || 'Sin nombre'}
                      </p>
                      {member.email && (
                        <p className='text-xs text-muted-foreground truncate flex items-center gap-1'>
                          <Mail className='h-3 w-3' />
                          {member.email}
                        </p>
                      )}
                      {member.role && (
                        <Badge variant='outline' className='mt-1 text-xs'>
                          {member.role}
                        </Badge>
                      )}
                    </div>
                    <div className='flex items-center gap-2'>
                      {team.leader?.id !== member.id && (
                        <Button
                          variant='ghost'
                          size='sm'
                          onClick={() => member.id && handleUpdateLeader(member.id)}
                          title='Establecer como líder'
                        >
                          <Crown className='h-4 w-4 text-yellow-600' />
                        </Button>
                      )}
                      {team.leader?.id === member.id && (
                        <Badge variant='outline' className='text-xs'>
                          <Crown className='h-3 w-3 mr-1 text-yellow-600' />
                          Líder
                        </Badge>
                      )}
                      <Button
                        variant='ghost'
                        size='sm'
                        onClick={() => handleRemoveMember(index)}
                        className='text-red-600 hover:text-red-700'
                      >
                        <X className='h-4 w-4' />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Formulario para agregar nuevo miembro */}
          <div className='border-t pt-4'>
            {!showAddForm ? (
              <Button
                variant='outline'
                onClick={() => setShowAddForm(true)}
                className='w-full'
              >
                <UserPlus className='h-4 w-4 mr-2' />
                Agregar Miembro
              </Button>
            ) : (
              <div className='space-y-3 p-4 border rounded-lg bg-muted/30'>
                <div className='flex items-center justify-between mb-2'>
                  <Label className='text-sm font-semibold'>Nuevo Miembro</Label>
                  <Button
                    variant='ghost'
                    size='sm'
                    onClick={() => {
                      setShowAddForm(false)
                      setNewMember({ name: '', email: '', role: 'member' })
                    }}
                  >
                    <X className='h-4 w-4' />
                  </Button>
                </div>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
                  <div className='space-y-2'>
                    <Label htmlFor='member-name'>Nombre</Label>
                    <Input
                      id='member-name'
                      placeholder='Nombre del usuario'
                      value={newMember.name}
                      onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                    />
                  </div>
                  <div className='space-y-2'>
                    <Label htmlFor='member-email'>Email</Label>
                    <Input
                      id='member-email'
                      type='email'
                      placeholder='email@ejemplo.com'
                      value={newMember.email}
                      onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                    />
                  </div>
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='member-role'>Rol</Label>
                  <Select
                    value={newMember.role}
                    onValueChange={(value) => setNewMember({ ...newMember, role: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='member'>Miembro</SelectItem>
                      <SelectItem value='admin'>Administrador</SelectItem>
                      <SelectItem value='coordinator'>Coordinador</SelectItem>
                      <SelectItem value='analyst'>Analista</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={handleAddMember} className='w-full'>
                  <Plus className='h-4 w-4 mr-2' />
                  Agregar al Equipo
                </Button>
              </div>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button variant='outline' onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={isLoading}>
            {isLoading ? 'Guardando...' : 'Guardar Cambios'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

