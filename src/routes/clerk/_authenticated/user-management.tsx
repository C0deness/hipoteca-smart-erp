import { createFileRoute } from '@tanstack/react-router'
import { SignedIn, useAuth, UserButton } from '@clerk/clerk-react'
import { ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { LearnMore } from '@/components/learn-more'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'

export const Route = createFileRoute('/clerk/_authenticated/user-management')({
  component: UserManagement,
})

function UserManagement() {
  const { user } = useAuth()

  return (
    <SignedIn>
      <Header>
        <Search />
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
          <UserButton />
        </div>
      </Header>

      <Main>
        <div className='mb-6'>
          <h1 className='text-2xl font-bold tracking-tight'>Gestión de Usuarios</h1>
          <p className='text-muted-foreground'>
            La gestión de usuarios ha sido simplificada. Usa Clerk para administrar usuarios.
          </p>
        </div>

        <div className='space-y-6'>
          <div className='rounded-lg border p-6'>
            <h2 className='text-lg font-semibold mb-4'>Información del Usuario Actual</h2>
            <div className='space-y-2'>
              <p><strong>Nombre:</strong> {user?.fullName || 'No disponible'}</p>
              <p><strong>Email:</strong> {user?.primaryEmailAddress?.emailAddress || 'No disponible'}</p>
              <p><strong>ID:</strong> {user?.id || 'No disponible'}</p>
            </div>
          </div>

          <div className='rounded-lg border p-6'>
            <h2 className='text-lg font-semibold mb-4'>Gestión de Usuarios con Clerk</h2>
            <p className='text-muted-foreground mb-4'>
              Usa el panel de administración de Clerk para gestionar usuarios, roles y permisos.
            </p>
            <Button asChild>
              <a href="https://dashboard.clerk.com" target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-4 w-4 mr-2" />
                Ir al Dashboard de Clerk
              </a>
            </Button>
          </div>

          <LearnMore
            title='Gestión de Usuarios'
            description='Aprende cómo gestionar usuarios, roles y permisos con Clerk'
            links={[
              {
                title: 'Documentación de Usuarios',
                href: 'https://clerk.com/docs/users',
                icon: ExternalLink,
              },
              {
                title: 'Gestión de Roles',
                href: 'https://clerk.com/docs/organizations',
                icon: ExternalLink,
              },
            ]}
          />
        </div>
      </Main>
    </SignedIn>
  )
}