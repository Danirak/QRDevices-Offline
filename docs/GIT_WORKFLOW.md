# Flujo de Trabajo con Git - SQM QR Devices

Este documento describe el flujo de trabajo recomendado para contribuir al proyecto.

## 📋 Reglas Generales

- **Rama principal**: `master` - Código estable y listo para producción
- **Ramas de desarrollo**: `feature/*`, `bugfix/*`, `hotfix/*`
- **NO hacer commit directo a `master`** (excepto emergencias)
- Usar Pull Requests para todos los cambios

---

## 🌿 Tipos de Ramas

### Feature Branches (nuevas funcionalidades)
```bash
feature/nombre-descriptivo
```
Ejemplos:
- `feature/safe-areas`
- `feature/offline-sync`
- `feature/user-management`

### Bugfix Branches (corrección de bugs)
```bash
bugfix/descripcion-del-bug
```
Ejemplos:
- `bugfix/navbar-overlap`
- `bugfix/login-validation`
- `bugfix/camera-permissions`

### Hotfix Branches (correcciones urgentes)
```bash
hotfix/descripcion
```
Ejemplos:
- `hotfix/critical-crash`
- `hotfix/data-loss`

---

## 🚀 Flujo de Trabajo Completo

### 1. Crear nueva rama desde master

```bash
# Asegurarse de estar en master actualizado
git checkout master
git pull origin master

# Crear nueva rama
git checkout -b feature/nombre-funcionalidad
```

### 2. Desarrollar la funcionalidad

- Hacer cambios en el código
- Probar localmente (localhost + APK)
- Hacer commits frecuentes con mensajes descriptivos

```bash
# Agregar archivos
git add .

# Commit con mensaje descriptivo
git commit -m "feat: Descripción de cambios"
```

### 3. Push de la rama feature

```bash
# Primera vez (crear rama remota)
git push -u origin feature/nombre-funcionalidad

# Pushes subsecuentes
git push
```

### 4. Crear Pull Request en GitHub

1. Ve a: https://github.com/Danirak/QRDevices-Offline
2. Verás un banner "Compare & pull request" → Click
3. Completa el template del PR:
   - Descripción clara de cambios
   - Marca los checkboxes relevantes
   - Agrega screenshots si hay cambios visuales
4. Asigna reviewers (si aplica)
5. Click en "Create Pull Request"

### 5. Code Review

- Esperar aprobación del equipo
- Responder a comentarios
- Hacer cambios si se solicitan:

```bash
# Hacer cambios
git add .
git commit -m "fix: Aplicar feedback del PR"
git push
```

### 6. Merge del Pull Request

Una vez aprobado, hay 3 opciones en GitHub:

- **Merge commit**: Mantiene todo el historial (recomendado para features grandes)
- **Squash and merge**: Combina todos los commits en uno (recomendado para features pequeñas)
- **Rebase and merge**: Linealiza el historial

Después del merge:

```bash
# Volver a master y actualizar
git checkout master
git pull origin master

# Eliminar rama local (opcional pero recomendado)
git branch -d feature/nombre-funcionalidad
```

---

## 💡 Convenciones de Commits

Usar prefijos para claridad:

- `feat:` - Nueva funcionalidad
- `fix:` - Corrección de bug
- `refactor:` - Refactorización de código
- `style:` - Cambios de formato/estilo
- `docs:` - Cambios en documentación
- `test:` - Agregar o modificar tests
- `chore:` - Tareas de mantenimiento
- `perf:` - Mejoras de performance

**Ejemplos:**
```bash
git commit -m "feat: Agregar sincronización automática en background"
git commit -m "fix: Corregir overlap de navbar en Samsung Galaxy"
git commit -m "refactor: Extraer lógica de auth a authService"
git commit -m "style: Actualizar colores según guía visual"
git commit -m "docs: Actualizar README con instrucciones de build"
```

---

## 🔄 Mantener la Rama Actualizada

Si trabajas por varios días en una feature, sincroniza con master periódicamente:

```bash
# Estando en tu rama feature
git checkout feature/mi-feature

# Traer últimos cambios de master
git fetch origin
git merge origin/master

# Resolver conflictos si existen, luego:
git add .
git commit -m "merge: Sincronizar con master"
git push
```

---

## 🆘 Comandos Útiles

### Ver ramas
```bash
git branch              # Locales
git branch -r           # Remotas
git branch -a           # Todas
```

### Cambiar de rama
```bash
git checkout nombre-rama
git checkout -          # Volver a la rama anterior
```

### Ver estado actual
```bash
git status
git log --oneline --graph --all
```

### Deshacer cambios
```bash
git restore archivo.txt              # Descartar cambios no staged
git restore --staged archivo.txt     # Sacar de staging
git reset --soft HEAD~1              # Deshacer último commit (mantener cambios)
git reset --hard HEAD~1              # Deshacer último commit (PERDER cambios)
```

### Eliminar ramas
```bash
git branch -d feature/nombre         # Local (solo si está mergeada)
git branch -D feature/nombre         # Local (forzar)
git push origin --delete feature/nombre  # Remota
```

---

## 📱 Build de APK para Testing

Antes de hacer PR, siempre buildear y testear la APK:

```bash
# Desde la raíz del proyecto
npm run build
npx cap sync android

cd android
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
.\gradlew.bat assembleDebug --no-daemon
```

La APK estará en: `android/app/build/outputs/apk/debug/app-debug.apk`

---

## ⚠️ Buenas Prácticas

1. **Commits pequeños y frecuentes** - Más fácil de revisar
2. **Mensajes descriptivos** - El equipo debe entender QUÉ y POR QUÉ
3. **Una funcionalidad por rama** - No mezclar features no relacionadas
4. **Testear SIEMPRE antes del PR** - Web + APK + Offline + Online
5. **Revisar el AGENTS.md** - Seguir convenciones del proyecto
6. **No subir APKs al repo** - Solo código fuente
7. **Sincronizar con master regularmente** - Evitar conflictos grandes

---

## 🎯 Checklist Antes del Pull Request

- [ ] ✅ Código testeado en localhost
- [ ] ✅ APK testeada en dispositivo real
- [ ] ✅ Probado modo offline y online
- [ ] ✅ Sin errores en consola
- [ ] ✅ Siguiendo convenciones de AGENTS.md
- [ ] ✅ Comentarios JSDoc agregados
- [ ] ✅ No rompe funcionalidad existente
- [ ] ✅ Rama sincronizada con master
- [ ] ✅ Commits con mensajes descriptivos

---

## 📞 ¿Necesitas ayuda?

- Revisa el [AGENTS.md](../AGENTS.md) para convenciones de código
- Revisa el [README.md](../README.md) para setup del proyecto
- Contacta al equipo en caso de dudas
