import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  beforeLoad: () => {
    // Verificar si hay un usuario autenticado en localStorage
    const user = localStorage.getItem('user')
    
    if (user) {
      // Si hay usuario, redirigir al dashboard
      throw redirect({
        to: '/dashboard',
      })
    } else {
      // Si no hay usuario, redirigir al sign-in
      throw redirect({
        to: '/sign-in',
      })
    }
  },
})
