# Script para subir cambios a GitHub
# Ejecutar: .\subir-a-github.ps1

Write-Host "🚀 Preparando cambios para GitHub..." -ForegroundColor Cyan
Write-Host ""

# Verificar si git está instalado
$gitPath = $null
$possiblePaths = @(
    "C:\Program Files\Git\cmd\git.exe",
    "C:\Program Files (x86)\Git\cmd\git.exe",
    "$env:LOCALAPPDATA\Programs\Git\cmd\git.exe",
    "git" # Si está en PATH
)

foreach ($path in $possiblePaths) {
    try {
        if ($path -eq "git") {
            $result = Get-Command git -ErrorAction SilentlyContinue
            if ($result) {
                $gitPath = "git"
                break
            }
        } else {
            if (Test-Path $path) {
                $gitPath = $path
                break
            }
        }
    } catch {
        continue
    }
}

if (-not $gitPath) {
    Write-Host "❌ Git no está instalado o no se encuentra en el PATH" -ForegroundColor Red
    Write-Host ""
    Write-Host "📋 Pasos manuales para subir cambios:" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "1. Instala Git desde: https://git-scm.com/download/win" -ForegroundColor White
    Write-Host "2. O ejecuta estos comandos manualmente:" -ForegroundColor White
    Write-Host ""
    Write-Host "   git init" -ForegroundColor Cyan
    Write-Host "   git remote add origin https://github.com/C0deness/hipoteca-smart-erp.git" -ForegroundColor Cyan
    Write-Host "   git add ." -ForegroundColor Cyan
    Write-Host "   git commit -m 'feat: Persistencia completa en MongoDB Atlas y funcionalidades de chat'" -ForegroundColor Cyan
    Write-Host "   git branch -M main" -ForegroundColor Cyan
    Write-Host "   git push -u origin main" -ForegroundColor Cyan
    Write-Host ""
    exit 1
}

Write-Host "✅ Git encontrado: $gitPath" -ForegroundColor Green
Write-Host ""

# Función para ejecutar git
function Invoke-Git {
    param([string[]]$Arguments)
    
    if ($gitPath -eq "git") {
        & git $Arguments
    } else {
        & $gitPath $Arguments
    }
}

# Verificar si ya existe un repositorio git
if (Test-Path .git) {
    Write-Host "📦 Repositorio git ya existe" -ForegroundColor Yellow
    Write-Host ""
    
    # Verificar remote
    $remote = Invoke-Git @("remote", "get-url", "origin") 2>$null
    if ($LASTEXITCODE -ne 0 -or -not $remote) {
        Write-Host "🔗 Agregando remote origin..." -ForegroundColor Cyan
        Invoke-Git @("remote", "add", "origin", "https://github.com/C0deness/hipoteca-smart-erp.git")
        Write-Host "✅ Remote agregado" -ForegroundColor Green
    } else {
        Write-Host "✅ Remote ya configurado: $remote" -ForegroundColor Green
    }
} else {
    Write-Host "📦 Inicializando repositorio git..." -ForegroundColor Cyan
    Invoke-Git @("init")
    Write-Host "✅ Repositorio inicializado" -ForegroundColor Green
    Write-Host ""
    
    Write-Host "🔗 Agregando remote origin..." -ForegroundColor Cyan
    Invoke-Git @("remote", "add", "origin", "https://github.com/C0deness/hipoteca-smart-erp.git")
    Write-Host "✅ Remote agregado" -ForegroundColor Green
    Write-Host ""
}

# Verificar estado
Write-Host ""
Write-Host "📊 Estado del repositorio:" -ForegroundColor Cyan
Invoke-Git @("status")
Write-Host ""

# Mostrar resumen de cambios
Write-Host ""
Write-Host "📋 Resumen de cambios principales:" -ForegroundColor Yellow
Write-Host "  • Persistencia completa en MongoDB Atlas" -ForegroundColor White
Write-Host "  • Modelo KanbanItem para persistencia del kanban" -ForegroundColor White
Write-Host "  • Sistema de chat con usuarios activos" -ForegroundColor White
Write-Host "  • Gestión de usuarios y equipos" -ForegroundColor White
Write-Host "  • Correcciones de nombres de clientes" -ForegroundColor White
Write-Host "  • Scripts de verificación de persistencia" -ForegroundColor White
Write-Host ""

# Preparar comandos para el usuario
Write-Host "📝 Comandos para subir cambios:" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Agregar todos los archivos:" -ForegroundColor Yellow
Write-Host "   git add ." -ForegroundColor White
Write-Host ""
Write-Host "2. Crear commit:" -ForegroundColor Yellow
Write-Host "   git commit -m 'feat: Persistencia completa MongoDB, Kanban y sistema de chat'" -ForegroundColor White
Write-Host ""
Write-Host "3. Configurar rama main:" -ForegroundColor Yellow
Write-Host "   git branch -M main" -ForegroundColor White
Write-Host ""
Write-Host "4. Subir cambios:" -ForegroundColor Yellow
Write-Host "   git push -u origin main" -ForegroundColor White
Write-Host ""

# Preguntar si quiere ejecutar automáticamente
$response = Read-Host "¿Deseas ejecutar estos comandos automáticamente? (S/N)"
if ($response -eq "S" -or $response -eq "s" -or $response -eq "Y" -or $response -eq "y") {
    Write-Host ""
    Write-Host "🔄 Ejecutando comandos..." -ForegroundColor Cyan
    Write-Host ""
    
    Write-Host "📦 Agregando archivos..." -ForegroundColor Cyan
    Invoke-Git @("add", ".")
    
    Write-Host "💾 Creando commit..." -ForegroundColor Cyan
    $commitMessage = "feat: Persistencia completa MongoDB, Kanban y sistema de chat

- Persistencia completa de datos en MongoDB Atlas
- Modelo KanbanItem para persistencia del kanban board
- Sistema de chat con usuarios activos del sistema
- Gestión completa de usuarios y equipos
- Correcciones en nombres de clientes
- Scripts de verificación de persistencia
- Endpoints CRUD para kanban items
- Integración de usuarios activos en chat"
    
    Invoke-Git @("commit", "-m", $commitMessage)
    
    Write-Host "🌿 Configurando rama main..." -ForegroundColor Cyan
    Invoke-Git @("branch", "-M", "main")
    
    Write-Host ""
    Write-Host "✅ Todo listo para hacer push!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📤 Para subir los cambios, ejecuta:" -ForegroundColor Yellow
    Write-Host "   git push -u origin main" -ForegroundColor White
    Write-Host ""
    Write-Host "💡 Si es la primera vez, GitHub puede pedirte autenticación." -ForegroundColor Cyan
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "📋 Ejecuta los comandos manualmente cuando estés listo." -ForegroundColor Yellow
    Write-Host ""
}

