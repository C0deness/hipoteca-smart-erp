Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Desplegando a Firebase Functions" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar que Firebase CLI esté instalado
try {
    $firebaseVersion = firebase --version
    Write-Host "✓ Firebase CLI: $firebaseVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Firebase CLI no encontrado. Instálalo con: npm install -g firebase-tools" -ForegroundColor Red
    exit 1
}

# Verificar autenticación
Write-Host "Verificando autenticación..." -ForegroundColor Yellow
try {
    firebase projects:list | Out-Null
    Write-Host "✓ Autenticado en Firebase" -ForegroundColor Green
} catch {
    Write-Host "⚠ No autenticado. Ejecutando firebase login..." -ForegroundColor Yellow
    firebase login
}

# Instalar dependencias en functions
Write-Host ""
Write-Host "Instalando dependencias en functions..." -ForegroundColor Yellow
Set-Location functions
npm install
Set-Location ..

# Desplegar
Write-Host ""
Write-Host "Desplegando Functions a Firebase..." -ForegroundColor Green
Write-Host "Esto puede tardar varios minutos..." -ForegroundColor Gray
Write-Host ""

firebase deploy --only functions

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  ✅ Despliegue completado" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Tu API estará disponible en:" -ForegroundColor Cyan
Write-Host "https://europe-west1-hipoteca-smart-id.cloudfunctions.net/api" -ForegroundColor White
Write-Host ""
Write-Host "No olvides:" -ForegroundColor Yellow
Write-Host "1. Configurar JWT_SECRET: firebase functions:secrets:set JWT_SECRET" -ForegroundColor Gray
Write-Host "2. Actualizar VITE_API_BASE_URL en el frontend" -ForegroundColor Gray
Write-Host ""

