# GUÍA RÁPIDA - Git Workflow
# ===========================

# 1️⃣ CREAR NUEVA FEATURE
# -----------------------
# Actualizar master
git checkout master
git pull origin master

# Crear rama feature
git checkout -b feature/nombre-descriptivo
# Ejemplos: feature/safe-areas, feature/offline-sync, feature/user-management


# 2️⃣ DESARROLLAR
# ---------------
# Hacer cambios en el código...
# Testear localmente: npm run dev
# Testear APK: npm run build && npx cap sync android

# Commit de cambios
git add .
git commit -m "feat: Descripción clara de cambios"

# Más commits conforme avanzas
git add .
git commit -m "feat: Otro cambio"


# 3️⃣ PUSH DE LA FEATURE
# ----------------------
# Primera vez (crea rama remota)
git push -u origin feature/nombre-descriptivo

# Pushes siguientes
git push


# 4️⃣ CREAR PULL REQUEST
# ----------------------
# Ir a: https://github.com/Danirak/QRDevices-Offline
# Click en "Compare & pull request"
# Completar el template
# Asignar reviewers (opcional)
# Click "Create Pull Request"


# 5️⃣ DESPUÉS DEL MERGE
# ---------------------
# Volver a master actualizado
git checkout master
git pull origin master

# Eliminar rama local (opcional)
git branch -d feature/nombre-descriptivo


# 🔥 COMANDOS DE EMERGENCIA
# -------------------------
# Deshacer cambios no guardados
git restore archivo.txt

# Deshacer último commit (mantener cambios)
git reset --soft HEAD~1

# Ver diferencias
git diff

# Ver historial
git log --oneline --graph


# 📋 CONVENCIONES DE COMMITS
# --------------------------
feat:      Nueva funcionalidad
fix:       Corrección de bug
refactor:  Refactorización
style:     Cambios visuales/formato
docs:      Documentación
test:      Tests
chore:     Mantenimiento
perf:      Performance


# ✅ CHECKLIST PRE-PR
# -------------------
- [ ] Testeado en localhost
- [ ] APK testeada en celular
- [ ] Modo offline funciona
- [ ] Modo online funciona
- [ ] Sin errores en consola
- [ ] Commits con mensajes claros
- [ ] Siguiendo AGENTS.md
