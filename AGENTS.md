# AGENTS.md
## Reglas para Agentes de IA (GitHub Copilot)

Este archivo define las reglas obligatorias que deben seguir
los agentes de IA (GitHub Copilot, Copilot Chat u otros)
al generar o modificar código en este repositorio.

Estas reglas son estrictas y no negociables.

---

## 1. Propósito del proyecto

Este proyecto es una **aplicación móvil** orientada a la visualización
y gestión de información de dispositivos.

La aplicación funciona en **modo offline y online**:

- **Modo offline**:
  - Permite registrar dispositivos mediante escaneo de códigos QR.
  - Guarda localmente los dispositivos y sus localizaciones.
  - No depende de conectividad a internet.

- **Modo online**:
  - Permite sincronizar los dispositivos registrados con la nube.
  - Envía la información a una base de datos remota.
  - Mantiene consistencia entre el estado local y el estado remoto.

La aplicación contempla tres modos de uso principales:
- Guardado de localizaciones de dispositivos.
- Visualización del detalle individual de un dispositivo.

Las prioridades del proyecto son:
- Funcionamiento confiable en entornos sin conectividad.
- Sincronización explícita y controlada con la nube.
- Persistencia local clara y trazable.
- Comportamiento predecible en todos los modos de uso.


---

## 2. Sistema visual y consistencia de interfaz (OBLIGATORIO)

La aplicación posee un **sistema visual definido** que debe mantenerse
consistente en todas las pantallas y componentes.

El agente de IA DEBE respetar estrictamente:

- Estructura del **header** (posición, tamaño y comportamiento).
- Tamaños de tipografía existentes (títulos, subtítulos, texto normal).
- Paleta de colores definida en el proyecto.
- Espaciados, márgenes y alineaciones ya establecidas.
- Estilo visual general de la aplicación.

### Reglas clave

- NO modificar colores existentes.
- NO cambiar tamaños de letra.
- NO alterar la estructura del header.
- NO introducir nuevos estilos visuales sin instrucción explícita.
- NO redefinir estilos globales.

Cualquier nuevo componente o pantalla DEBE:
- Reutilizar estilos existentes.
- Mantener coherencia visual con el resto de la aplicación.
- Adaptarse al sistema visual actual sin introducir variaciones.

Si existe duda sobre un estilo, el agente DEBE:
- Buscar estilos existentes en el proyecto.
- O solicitar aclaración antes de generar cambios visuales.

---

## 3. Reglas globales (OBLIGATORIAS)

- Toda función nueva DEBE incluir un bloque de comentarios **JSDoc**.
- Todas las variables y funciones DEBEN usar **camelCase**.
- NO usar `snake_case`.
- Evitar lógica implícita o “mágica”.
- Priorizar claridad por sobre optimización prematura.

---

## 4. Convenciones de código

### Funciones
- Las funciones deben ser pequeñas y de propósito único.
- Preferir funciones puras cuando sea posible.
- Los efectos secundarios deben ser explícitos.

### Nombres
- Usar nombres descriptivos, aunque sean más largos.
- Variables booleanas deben comenzar con:
  - `is`
  - `has`
  - `can`

### Comentarios
- JSDoc es obligatorio para funciones públicas o reutilizables.
- Comentarios inline solo cuando la lógica no sea evidente.

---

## 5. Arquitectura del proyecto

La estructura de carpetas del proyecto define responsabilidades claras
y debe respetarse estrictamente.

### Estructura y responsabilidades

- `components/`
  → Componentes reutilizables de interfaz (UI).

- `screens/`
  → Pantallas completas de la aplicación.
  → Orquestan componentes y lógica visual.

- `services/`
  → Lógica de negocio, acceso a datos, servicios y conexiones externas.

- `utils/`
  → Funciones utilitarias puras, sin efectos secundarios.

- `resources/`
  → Recursos estáticos, configuración y assets del sistema.

- `icons/`
  → Íconos utilizados por la aplicación.

- `android/`
  → Código específico de Android / Capacitor.

- `backend/`
  → Código y recursos relacionados al backend del sistema.

---

### Scripts del proyecto

- `scripts/`
  → Scripts oficiales del sistema.
  → Scripts utilizados para tareas reales del proyecto
    (builds, arquitectura, automatizaciones, utilidades internas).

- `scripts-test/`
  → Scripts temporales o experimentales.
  → Scripts generados para pruebas, validaciones o experimentos.
  → Scripts creados por agentes de IA para testear ideas.
  → Estos scripts NO forman parte del sistema productivo.

El agente DEBE:
- Colocar scripts de prueba únicamente en `scripts-test/`.
- NO dejar scripts experimentales en `scripts/`.
- NO mezclar scripts de prueba con scripts oficiales del sistema.

---

### Base de datos y modelo de datos

Dentro de `backend/context/` existe el archivo:

- `schema.sql`

Este archivo define la **estructura completa y oficial de la base de datos**.

Reglas obligatorias:
- El agente DEBE guiarse por `schema.sql` al trabajar con datos.
- NO inventar tablas, columnas o relaciones.
- NO crear variables o modelos que contradigan el esquema existente.
- Ante cualquier duda sobre la estructura de datos, revisar `schema.sql`.

El archivo `schema.sql` es la fuente de verdad del modelo de datos.


---

## 6. Comandos y scripts

### Scripts de desarrollo

#### `command:start_all`
- **Ruta**: `./scripts/start-all.ps1`
- **Propósito**: Inicia el frontend y backend de la aplicación simultáneamente
- **Características**:
  - Limpia puertos 3000 y 5173 si están ocupados
  - Ejecuta el backend en modo desarrollo (con nodemon en puerto 3000)
  - Ejecuta el frontend en modo desarrollo (con Vite en puerto 5173)
  - Abre dos ventanas de PowerShell separadas
  - Muestra las URLs de acceso cuando ambos servicios están listos

- **Implementación**:
  - Usa `npm.cmd` en lugar de `npm` para evitar problemas con políticas de ejecución de PowerShell
  - Usa `-ExecutionPolicy Bypass` en las ventanas hijas para garantizar la ejecución
  - Espera 3 segundos entre el inicio del backend y frontend para asegurar que la base de datos esté lista

- **URLs generadas**:
  - Backend: `http://localhost:3000`
  - Frontend: `http://localhost:5173`

- **Notas importantes**:
  - Si PowerShell tiene restricciones de políticas de ejecución, usar: `npm.cmd` directamente
  - El script NO requiere permisos de administrador
  - Funciona con política de ejecución `Restricted` gracias al uso de `npm.cmd`

### Scripts de arquitectura
- `command:run_architecture`
  - `./scripts/run-architecture.md`
