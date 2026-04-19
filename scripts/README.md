# Scripts del Proyecto

Este directorio contiene los scripts oficiales del sistema para automatizar
tareas comunes de desarrollo y despliegue.

---

## Scripts Disponibles

### `start-all.ps1`

Inicia el frontend y backend de la aplicación simultáneamente en modo desarrollo.

#### Uso

```powershell
./scripts/start-all.ps1
```

O desde VS Code con el comando:

```
command:start_all
```

#### Qué hace

1. **Limpia puertos ocupados**: Verifica si los puertos 3000 y 5173 están en uso y los libera
2. **Inicia el backend**: Abre una ventana PowerShell con el servidor Node.js (puerto 3000)
3. **Inicia el frontend**: Abre una ventana PowerShell con Vite dev server (puerto 5173)
4. **Muestra URLs**: Indica las direcciones donde están corriendo los servicios

#### URLs generadas

- **Backend**: http://localhost:3000
- **Frontend**: http://localhost:5173

#### Solución a Problemas Comunes

**Problema**: Error de política de ejecución de PowerShell

```
La ejecución de scripts está deshabilitada en este sistema
```

**Solución implementada**:
- El script usa `npm.cmd` en lugar de `npm` para evitar restricciones
- Las ventanas hijas usan `-ExecutionPolicy Bypass`
- NO requiere cambiar la política de ejecución del sistema
- NO requiere permisos de administrador

**Problema**: Puerto ya en uso

**Solución implementada**:
- El script detecta y cierra procesos en los puertos 3000 y 5173 automáticamente

---

## Scripts Experimentales

Los scripts experimentales o de prueba deben colocarse en `scripts-test/`
y NO en este directorio.

---

## Notas Técnicas

### ¿Por qué `npm.cmd`?

En Windows, cuando ejecutas `npm` en PowerShell, el sistema busca `npm.ps1`.
Si la política de ejecución está restringida, falla.

Al usar `npm.cmd`, ejecutamos el archivo batch directamente, lo cual NO está
sujeto a las políticas de ejecución de scripts de PowerShell.

### ¿Por qué `-ExecutionPolicy Bypass`?

Aunque el script principal puede requerir permisos para ejecutarse,
las ventanas hijas usan `-ExecutionPolicy Bypass` para garantizar
que puedan ejecutar comandos sin restricciones, manteniendo la
seguridad del sistema principal.

---

## Mantenimiento

Al crear nuevos scripts:

1. Documentarlos en este README
2. Actualizar `AGENTS.md` si son comandos principales
3. Usar `npm.cmd` para compatibilidad con políticas restrictivas
4. Incluir comentarios JSDoc en scripts complejos
5. Probar en entornos con políticas de ejecución restrictivas
