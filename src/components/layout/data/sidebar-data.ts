import {
  LayoutDashboard,
  Users,
  Home,
  FileText,
  Calculator,
  MessageSquare,
  Settings,
  Bell,
  ShieldCheck,
  Building2,
  FileCheck,
  CreditCard,
  BookOpen,
  Wallet,
  Video,
  Calendar,
  UserPlus,
  CheckSquare,
  Users2,
} from 'lucide-react'
import { type SidebarData } from '../types'

export const sidebarData: SidebarData = {
  user: {
    name: 'Admin Hipoteca',
    email: 'admin@hipotecasmart.com',
    avatar: '/avatars/admin.jpg',
  },
  teams: [
    {
      name: 'Hipoteca Smart ERP',
      logo: Building2,
      plan: 'Sistema Completo',
    },
    {
      name: 'Sucursal Central',
      logo: Home,
      plan: 'Principal',
    },
    {
      name: 'Sucursal Norte',
      logo: Building2,
      plan: 'Regional',
    },
  ],
  navGroups: [
    {
      title: 'Dashboard',
      items: [
        {
          title: 'Panel Principal',
          url: '/dashboard',
          icon: LayoutDashboard,
        },
        {
          title: 'Comisiones',
          url: '/analytics',
          icon: Wallet,
        },
        {
          title: 'Reportes',
          url: '/reports',
          icon: FileText,
        },
      ],
    },
    {
      title: 'Gestión de Clientes',
      items: [
        {
          title: 'Leads',
          url: '/leads',
          icon: UserPlus,
        },
        {
          title: 'Clientes',
          url: '/clients',
          icon: Users,
        },
        {
          title: 'Documentos',
          url: '/documents',
          icon: FileCheck,
        },
        {
          title: 'Calendario',
          url: '/calendario',
          icon: Calendar,
        },
        {
          title: 'Cierre',
          url: '/cierre',
          icon: CheckSquare,
        },
        {
          title: 'Videollamadas',
          url: '/videollamadas',
          icon: Video,
        },
        {
          title: 'Pagos',
          url: '/payments',
          icon: CreditCard,
        },
      ],
    },
    {
      title: 'Hipotecas',
      items: [
        {
          title: 'Hipotecas',
          url: '/mortgages',
          icon: Home,
        },
        {
          title: 'Simuladores',
          url: '/simulators',
          icon: Calculator,
        },
      ],
    },
    {
      title: 'Comunicación',
      items: [
        {
          title: 'Mensajes',
          url: '/chats',
          badge: '5',
          icon: MessageSquare,
        },
      ],
    },
    {
      title: 'Recursos',
      items: [
        {
          title: 'Recursos',
          url: '/recursos',
          icon: BookOpen,
        },
      ],
    },
    {
      title: 'Organización',
      items: [
        {
          title: 'Equipos',
          url: '/teams',
          icon: Users2,
        },
      ],
    },
    {
      title: 'Sistema',
      items: [
        {
          title: 'Configuración',
          url: '/settings',
          icon: Settings,
        },
        {
          title: 'Autenticación',
          icon: ShieldCheck,
          items: [
            {
              title: 'Iniciar Sesión',
              url: '/sign-in',
            },
            {
              title: 'Registrarse',
              url: '/sign-up',
            },
            {
              title: 'Gestión de Usuarios',
              url: '/users',
            },
          ],
        },
      ],
    },
  ],
}
