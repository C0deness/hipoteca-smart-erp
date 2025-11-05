import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Eye, EyeOff, Mail, Lock, AlertCircle } from 'lucide-react'

interface UserAuthFormProps {
  redirectTo?: string
}

export function UserAuthForm({ redirectTo }: UserAuthFormProps) {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  })
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
    // Limpiar error cuando el usuario empiece a escribir
    if (error) setError('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      // Simular validación
      if (!formData.email || !formData.password) {
        setError('Por favor, completa todos los campos')
        return
      }

      if (!formData.email.includes('@')) {
        setError('Por favor, ingresa un email válido')
        return
      }

      // Simular llamada a API
      await new Promise(resolve => setTimeout(resolve, 1000))

      // Simular login exitoso
      if (formData.email === 'admin@hipoteca.com' && formData.password === 'admin123') {
        // Guardar en localStorage si "Recordarme" está marcado
        if (formData.rememberMe) {
          localStorage.setItem('user', JSON.stringify({
            email: formData.email,
            name: 'Administrador',
            role: 'ADMIN'
          }))
        }
        
        // Redirigir
        if (redirectTo) {
          window.location.href = redirectTo
        } else {
          window.location.href = '/dashboard'
        }
      } else {
        setError('Credenciales incorrectas. Usa admin@hipoteca.com / admin123')
      }
    } catch (err) {
      setError('Error al iniciar sesión. Inténtalo de nuevo.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className='space-y-4'>
      {/* Email */}
      <div className='space-y-2'>
        <Label htmlFor='email'>Correo electrónico</Label>
        <div className='relative'>
          <Mail className='absolute left-3 top-3 h-4 w-4 text-gray-400' />
          <Input
            id='email'
            type='email'
            placeholder='tu@email.com'
            value={formData.email}
            onChange={(e) => handleInputChange('email', e.target.value)}
            className='pl-10'
            required
          />
        </div>
      </div>

      {/* Contraseña */}
      <div className='space-y-2'>
        <Label htmlFor='password'>Contraseña</Label>
        <div className='relative'>
          <Lock className='absolute left-3 top-3 h-4 w-4 text-gray-400' />
          <Input
            id='password'
            type={showPassword ? 'text' : 'password'}
            placeholder='Tu contraseña'
            value={formData.password}
            onChange={(e) => handleInputChange('password', e.target.value)}
            className='pl-10 pr-10'
            required
          />
          <Button
            type='button'
            variant='ghost'
            size='sm'
            className='absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent'
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? (
              <EyeOff className='h-4 w-4 text-gray-400' />
            ) : (
              <Eye className='h-4 w-4 text-gray-400' />
            )}
          </Button>
        </div>
      </div>

      {/* Recordarme */}
      <div className='flex items-center justify-between'>
        <div className='flex items-center space-x-2'>
          <Checkbox
            id='rememberMe'
            checked={formData.rememberMe}
            onCheckedChange={(checked) => handleInputChange('rememberMe', checked as boolean)}
          />
          <Label htmlFor='rememberMe' className='text-sm'>
            Recordarme
          </Label>
        </div>
        <Button
          type='button'
          variant='link'
          className='text-sm px-0'
          onClick={() => {
            // Aquí iría la lógica para recuperar contraseña
            alert('Funcionalidad de recuperación de contraseña en desarrollo')
          }}
        >
          ¿Olvidaste tu contraseña?
        </Button>
      </div>

      {/* Error */}
      {error && (
        <Alert variant='destructive'>
          <AlertCircle className='h-4 w-4' />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Botón de envío */}
      <Button
        type='submit'
        className='w-full'
        disabled={isLoading}
      >
        {isLoading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
      </Button>
    </form>
  )
}