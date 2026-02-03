# Instrucciones para Debug en Android

## Opción 1: Ver logs en Chrome DevTools (RECOMENDADO)

1. Conecta tu celular con USB
2. Activa "Depuración USB" en el celular (Opciones de Desarrollador)
3. Abre Chrome en la PC
4. Ve a: `chrome://inspect/#devices`
5. Deberías ver tu app listada
6. Click en "inspect" para abrir DevTools
7. Ve a la pestaña "Console" para ver todos los console.logs

## Opción 2: Ver logs desde Android Studio

1. Abre Android Studio
2. Ve a View → Tool Windows → Logcat
3. Busca por "chromium" o filtra por tu app

## Logs agregados

- 🔷 LoginScreen: Logs en azul
- 🔹 AuthService: Logs en celeste
- ✅ Éxito
- ❌ Error

Esto te permitirá ver exactamente dónde se detiene el proceso de login.
