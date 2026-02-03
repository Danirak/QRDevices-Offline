# Guía de Capacitor - SQM QR Devices

## ✅ Configuración Completada

Tu app ahora está configurada con Capacitor y puede ser convertida en una app móvil nativa para Android.

---

## 📱 Desarrollo Web (Como siempre)

Para desarrollo local en el navegador:

```powershell
# Frontend
npm run dev

# Backend
cd backend
npm start
```

Abre: `http://localhost:5173`

---

## 🚀 Build para Android

### Opción 1: Comando rápido
```powershell
npm run build:android
```

Esto hará:
1. Build de producción (`vite build`)
2. Sincronización con Android (`cap sync`)
3. Abre Android Studio automáticamente

### Opción 2: Paso a paso
```powershell
# 1. Build
npm run build

# 2. Sync
npx cap sync

# 3. Abrir Android Studio
npx cap open android
```

---

## 📦 Generar APK para instalar en tu celular

### En Android Studio:

1. **Menu**: Build → Build Bundle(s)/APK(s) → Build APK(s)
2. Espera a que compile (~2-5 minutos)
3. Click en "locate" cuando termine
4. Encuentra el APK en: `android/app/build/outputs/apk/debug/app-debug.apk`

### Instalar en tu celular:

1. **Habilita modo desarrollador** en tu Android:
   - Ajustes → Acerca del teléfono
   - Toca "Número de compilación" 7 veces
   - Vuelve y entra a "Opciones de desarrollador"
   - Activa "Instalación de apps desconocidas"

2. **Transfiere el APK** a tu celular:
   - Por cable USB
   - Por email
   - Por Google Drive/Dropbox

3. **Instala** tocando el archivo APK

---

## 🔧 Plugins Instalados

- **@capacitor/camera** - Acceso a la cámara para escanear QR
- **@capacitor/geolocation** - GPS para capturar ubicación
- **@capacitor/preferences** - Almacenamiento local persistente

---

## ⚙️ Permisos Configurados

El AndroidManifest.xml ya tiene:
- ✅ INTERNET (para API)
- ✅ CAMERA (para escanear QR)
- ✅ ACCESS_FINE_LOCATION (GPS preciso)
- ✅ ACCESS_COARSE_LOCATION (GPS aproximado)

---

## 📝 Notas Importantes

### Desarrollo local sigue igual
- Todos tus comandos `npm run dev` siguen funcionando
- Capacitor NO afecta el desarrollo web
- Solo usas Capacitor cuando quieres generar la app móvil

### Estructura del proyecto
```
SQMQRDevices/
├── src/              ← Tu código (sin cambios)
├── screens/          ← Tus pantallas (sin cambios)
├── backend/          ← API (sin cambios)
├── dist/             ← Build de producción (generado)
├── android/          ← Proyecto Android (nuevo)
└── capacitor.config.ts ← Config de Capacitor
```

### Para actualizar la app móvil
Cada vez que cambies código:
```powershell
npm run build
npx cap sync
```

---

## 🐛 Troubleshooting

**Error: "Android SDK not found"**
- Instala Android Studio: https://developer.android.com/studio
- Abre Android Studio y descarga el SDK

**APK no instala en el celular**
- Verifica que habilitaste "Instalación de apps desconocidas"
- Algunos celulares requieren permitir por cada app (Chrome, Files, etc.)

**La cámara no funciona**
- Verifica permisos en Configuración → Apps → SQM QR Devices
- Acepta permisos cuando la app lo solicite

---

## 📚 Recursos

- Documentación Capacitor: https://capacitorjs.com/docs
- Plugins disponibles: https://capacitorjs.com/docs/plugins
- Android Studio: https://developer.android.com/studio
