import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Eye, EyeOff, Building2, Mail, Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Separator } from '@/components/ui/separator'
import { useTheme } from '@/context/theme-provider'

export function SignIn() {
  const navigate = useNavigate()
  const { resolvedTheme } = useTheme()
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  })
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  
  // Determinar qué logo usar según el tema
  const logoSrc = resolvedTheme === 'dark' 
    ? '/images/Logo_darkmode.png' 
    : '/images/Logo_clearmode.png'

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
    if (error) setError('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      // Validación básica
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
        
        // Navegar al dashboard
        navigate({ to: '/dashboard' })
      } else {
        setError('Credenciales incorrectas. Usa admin@hipoteca.com / admin123')
      }
    } catch (err) {
      setError('Error al iniciar sesión. Inténtalo de nuevo.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleGoogleLogin = async () => {
    setIsLoading(true)
    setError('')
    
    try {
      // Simular login con Google
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Simular login exitoso
      localStorage.setItem('user', JSON.stringify({
        email: 'usuario@gmail.com',
        name: 'Usuario Google',
        role: 'USER',
        provider: 'google'
      }))
      
      navigate({ to: '/dashboard' })
    } catch (err) {
      setError('Error al iniciar sesión con Google. Inténtalo de nuevo.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleAppleLogin = async () => {
    setIsLoading(true)
    setError('')
    
    try {
      // Simular login con Apple
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Simular login exitoso
      localStorage.setItem('user', JSON.stringify({
        email: 'usuario@icloud.com',
        name: 'Usuario Apple',
        role: 'USER',
        provider: 'apple'
      }))
      
      navigate({ to: '/dashboard' })
    } catch (err) {
      setError('Error al iniciar sesión con Apple. Inténtalo de nuevo.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="bg-muted flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        {/* Logo */}
        <a href="#" className="flex items-center gap-2 self-center font-medium">
          <div className="flex size-8 items-center justify-center">
            <img 
              src={logoSrc} 
              alt="Hipoteca Smart ERP"
              className="h-8 w-auto object-contain"
            />
          </div>
          <span className="text-lg font-semibold">Hipoteca Smart ERP</span>
        </a>

        {/* Formulario */}
        <Card>
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl text-center">Iniciar Sesión</CardTitle>
            <CardDescription className="text-center">
              Ingresa tus credenciales para acceder al sistema
          </CardDescription>
        </CardHeader>
        <CardContent>
            {/* Botones de login social */}
            <div className="space-y-3">
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={handleGoogleLogin}
                disabled={isLoading}
              >
                <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
                Continuar con Google
              </Button>

              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={handleAppleLogin}
                disabled={isLoading}
              >
                <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.96-1.5.13 1.17-.33 2.35-1.11 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.1-3.11z"/>
                </svg>
                Continuar con Apple
              </Button>
            </div>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <Separator className="w-full" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                  O continúa con
                </span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email">Correo electrónico</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="tu@email.com"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              {/* Contraseña */}
              <div className="space-y-2">
                <Label htmlFor="password">Contraseña</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Tu contraseña"
                    value={formData.password}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                    className="pl-10 pr-10"
                    required
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Eye className="h-4 w-4 text-muted-foreground" />
                    )}
                  </Button>
                </div>
              </div>

              {/* Recordarme y Olvidé contraseña */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="rememberMe"
                    checked={formData.rememberMe}
                    onCheckedChange={(checked) => handleInputChange('rememberMe', checked as boolean)}
                  />
                  <Label htmlFor="rememberMe" className="text-sm">
                    Recordarme
                  </Label>
                </div>
                <Button
                  type="button"
                  variant="link"
                  className="text-sm px-0 h-auto"
                  onClick={() => {
                    alert('Funcionalidad de recuperación de contraseña en desarrollo')
                  }}
                >
                  ¿Olvidaste tu contraseña?
                </Button>
              </div>

              {/* Error */}
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {/* Botón de envío */}
              <Button
                type="submit"
                className="w-full"
                disabled={isLoading}
              >
                {isLoading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
              </Button>
            </form>
        </CardContent>
        </Card>

        {/* Enlace a registro */}
        <div className="text-center">
          <p className="text-sm text-muted-foreground">
            ¿No tienes una cuenta?{' '}
            <Button
              type="button"
              variant="link"
              className="text-sm px-0 h-auto p-0"
              onClick={() => navigate({ to: '/sign-up' })}
            >
              Regístrate aquí
            </Button>
          </p>
        </div>

        {/* Credenciales de prueba */}
        <Card className="bg-muted/50">
          <CardContent className="pt-6">
            <div className="text-center space-y-2">
              <p className="text-sm font-medium text-muted-foreground">
                Credenciales de prueba:
              </p>
              <div className="space-y-1">
                <p className="text-xs font-mono text-muted-foreground">
                  admin@hipoteca.com
                </p>
                <p className="text-xs font-mono text-muted-foreground">
                  admin123
                </p>
              </div>
            </div>
          </CardContent>
      </Card>
      </div>
    </div>
  )
}