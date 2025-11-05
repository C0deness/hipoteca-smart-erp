# 📤 Instrucciones para Subir Cambios a GitHub

## ⚠️ Git no está instalado

Git no se encuentra en tu sistema. Necesitas instalarlo primero.

## 🔧 Opción 1: Instalar Git (Recomendado)

### Pasos para instalar Git:

1. **Descargar Git:**
   - Ve a: https://git-scm.com/download/win
   - Descarga la versión para Windows
   - Ejecuta el instalador

2. **Durante la instalación:**
   - Acepta las opciones por defecto
   - Asegúrate de marcar "Add Git to PATH"
   - Completa la instalación

3. **Reiniciar PowerShell:**
   - Cierra y abre PowerShell nuevamente
   - O ejecuta: `refreshenv` (si usas Chocolatey)

4. **Verificar instalación:**
   ```powershell
   git --version
   ```

5. **Ejecutar comandos:**
   ```powershell
   # 1. Inicializar repositorio
   git init
   
   # 2. Agregar remote origin
   git remote add origin https://github.com/C0deness/hipoteca-smart-erp.git
   
   # 3. Agregar todos los archivos
   git add .
   
   # 4. Crear commit
   git commit -m "feat: Persistencia completa MongoDB, Kanban y sistema de chat"
   
   # 5. Configurar rama main
   git branch -M main
   
   # 6. Subir cambios
   git push -u origin main
   ```

## 🖥️ Opción 2: Usar GitHub Desktop (Más fácil)

### Pasos:

1. **Descargar GitHub Desktop:**
   - Ve a: https://desktop.github.com/
   - Descarga e instala GitHub Desktop

2. **Iniciar sesión:**
   - Abre GitHub Desktop
   - Inicia sesión con tu cuenta de GitHub

3. **Agregar repositorio:**
   - Click en "File" > "Add local repository"
   - Selecciona la carpeta: `C:\Users\cex\Desktop\hipoteca-smart-erp-main`
   - Si no existe el repositorio, click en "Create a new repository"

4. **Configurar repositorio:**
   - Name: `hipoteca-smart-erp`
   - Local path: `C:\Users\cex\Desktop\hipoteca-smart-erp-main`
   - Click "Create repository"

5. **Publicar en GitHub:**
   - Click en "Publish repository"
   - URL: `https://github.com/C0deness/hipoteca-smart-erp.git`
   - Click "Publish repository"

6. **Hacer commit y push:**
   - En la pestaña "Changes", verás todos los archivos modificados
   - Escribe un mensaje de commit: `feat: Persistencia completa MongoDB, Kanban y sistema de chat`
   - Click en "Commit to main"
   - Click en "Push origin" para subir los cambios

## 🌐 Opción 3: Usar GitHub Web (Solo para archivos pequeños)

Si solo necesitas subir algunos archivos específicos:

1. Ve a: https://github.com/C0deness/hipoteca-smart-erp
2. Click en "Add file" > "Upload files"
3. Arrastra los archivos que quieres subir
4. Escribe un mensaje de commit
5. Click en "Commit changes"

**⚠️ Nota:** Esta opción no es recomendada para muchos archivos o proyectos grandes.

## 📋 Resumen de Cambios a Subir

### Archivos Nuevos:
- `backend/models/KanbanItem.js`
- `src/features/cierre/hooks.ts`
- `backend/scripts/verify-persistence.js`
- `PERSISTENCIA_DATOS.md`
- `CHANGELOG_RECIENTE.md`
- `subir-a-github.ps1`
- `INSTRUCCIONES_GITHUB.md`

### Archivos Modificados Principales:
- `backend/server.js` - Endpoints para kanban items
- `backend/db.js` - Mejoras en conexión
- `src/features/cierre/index.tsx` - Persistencia del kanban
- `src/lib/api.ts` - Métodos para kanban items
- `src/features/chats/index.tsx` - Chat con usuarios activos
- `src/features/chats/components/new-chat.tsx` - Interfaz actualizada
- `src/features/chats/data/chat-types.ts` - Tipos actualizados

## ✅ Verificación Post-Instalación

Después de instalar Git, verifica que funciona:

```powershell
git --version
```

Deberías ver algo como: `git version 2.x.x`

## 🔐 Configuración Inicial de Git (Solo primera vez)

Después de instalar Git, configura tu identidad:

```powershell
git config --global user.name "Tu Nombre"
git config --global user.email "tu-email@ejemplo.com"
```

## 📝 Mensaje de Commit Sugerido

```
feat: Persistencia completa MongoDB, Kanban y sistema de chat

- Persistencia completa de datos en MongoDB Atlas
- Modelo KanbanItem para persistencia del kanban board
- Sistema de chat con usuarios activos del sistema
- Gestión completa de usuarios y equipos
- Correcciones en nombres de clientes
- Scripts de verificación de persistencia
- Endpoints CRUD para kanban items
- Integración de usuarios activos en chat
```

## 🆘 Solución de Problemas

### Error: "git: command not found"
- **Solución:** Git no está instalado o no está en el PATH
- **Solución:** Reinstala Git y asegúrate de marcar "Add Git to PATH"

### Error: "remote origin already exists"
- **Solución:** El remote ya está configurado
- **Solución:** Usa: `git remote set-url origin https://github.com/C0deness/hipoteca-smart-erp.git`

### Error: "Authentication failed"
- **Solución:** Necesitas autenticarte en GitHub
- **Solución:** Usa un Personal Access Token en lugar de contraseña
- **Solución:** O usa GitHub Desktop que maneja la autenticación automáticamente

### Error: "Permission denied"
- **Solución:** Verifica que tienes permisos para escribir en el repositorio
- **Solución:** Asegúrate de estar autenticado con la cuenta correcta

## 💡 Recomendación

**Para usuarios principiantes:** Usa **GitHub Desktop** (Opción 2)
- Más fácil de usar
- Interfaz gráfica
- Maneja la autenticación automáticamente
- No requiere conocimiento de comandos

**Para usuarios avanzados:** Instala **Git** (Opción 1)
- Más control
- Comandos flexibles
- Mejor para automatización

