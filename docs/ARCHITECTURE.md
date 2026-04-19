# Arquitectura del Proyecto SQM QR Devices

## 📋 Descripción General

SQM QR Devices es una aplicación móvil híbrida desarrollada con React y Capacitor, que permite gestionar dispositivos mediante códigos QR. La aplicación funciona en modo offline y se sincroniza con un backend Node.js/Express que utiliza PostgreSQL como base de datos.

---

## 🛠️ Tecnologías Utilizadas

### Frontend (Aplicación Móvil)
- **React** 19.2.4 - Framework principal de UI
- **TypeScript** 5.8.2 - Lenguaje de programación tipado
- **Vite** 6.2.0 - Build tool y bundler
- **React Router DOM** 7.13.0 - Navegación y enrutamiento
- **Capacitor** 8.0.2 - Framework para aplicaciones nativas
  - @capacitor/android - Plataforma Android
  - @capacitor/camera - Acceso a la cámara
  - @capacitor/geolocation - Geolocalización
  - @capacitor/preferences - Almacenamiento local
- **html5-qrcode** 2.3.8 - Escaneo de códigos QR
- **Lucide React** 0.563.0 - Iconografía

### Backend (Servidor API)
- **Node.js** - Runtime de JavaScript
- **Express** 4.18.2 - Framework web
- **PostgreSQL** (vía pg 8.11.3) - Base de datos relacional
- **JWT** 9.0.2 - Autenticación con tokens
- **bcrypt** 5.1.1 - Encriptación de contraseñas
- **CORS** 2.8.5 - Gestión de peticiones cross-origin
- **dotenv** 16.3.1 - Variables de entorno

### Herramientas de Desarrollo
- **@vitejs/plugin-react** - Plugin de React para Vite
- **@capacitor/assets** - Generación de assets nativos
- **nodemon** - Desarrollo del backend con hot-reload

---

## 📁 Estructura del Proyecto

```
SQMQRDevices-Offline/
├── 📱 Frontend (React + Capacitor)
│   ├── screens/               # Pantallas de la aplicación
│   │   ├── LoginScreen.tsx
│   │   ├── HomeScreen.tsx
│   │   ├── QRScannerScreen.tsx
│   │   ├── DeviceDetailScreen.tsx
│   │   ├── DevicesListScreen.tsx
│   │   └── SettingsScreen.tsx
│   │
│   ├── components/            # Componentes reutilizables
│   │   ├── Button.tsx
│   │   └── Layout.tsx
│   │
│   ├── services/             # Servicios de negocio
│   │   ├── apiService.ts     # Integración con backend
│   │   └── authService.ts    # Gestión de autenticación
│   │
│   ├── utils/                # Utilidades
│   │   ├── distance.ts       # Cálculos de distancia
│   │   └── serverDiscovery.ts # Auto-descubrimiento del servidor
│   │
│   ├── App.tsx               # Componente raíz con Context API
│   ├── index.tsx             # Entry point
│   ├── types.ts              # Definiciones TypeScript
│   ├── constants.ts          # Constantes globales
│   │
│   └── 📝 Configuración
│       ├── vite.config.ts
│       ├── tsconfig.json
│       ├── capacitor.config.ts
│       ├── package.json
│       └── index.html
│
├── 🖥️ Backend (Node.js + Express)
│   ├── server.js             # Servidor principal
│   ├── db.js                 # Configuración de PostgreSQL
│   ├── package.json
│   │
│   ├── context/
│   │   └── schema.sql        # Esquema de base de datos
│   │
│   └── 🛠️ Scripts de utilidad
│       ├── create-test-user.js
│       ├── inspect-db.js
│       ├── reset-password.js
│       └── test-login.js
│
├── 📱 Android (Proyecto Nativo)
│   ├── build.gradle
│   ├── capacitor.settings.gradle
│   ├── gradle.properties
│   ├── settings.gradle
│   │
│   └── app/
│       ├── build.gradle
│       ├── src/main/
│       │   ├── AndroidManifest.xml
│       │   ├── assets/
│       │   │   ├── capacitor.config.json
│       │   │   └── public/
│       │   ├── java/com/
│       │   └── res/          # Recursos Android
│       └── capacitor.build.gradle
│
├── 📄 Documentación
│   ├── README.md
│   ├── AGENTS.md             # Reglas para agentes IA
│   ├── CAPACITOR_GUIDE.md
│   └── DEBUG_INSTRUCTIONS.md
│
└── 🔧 Scripts
    └── scripts/
        └── run-architecture.md
```

---

## 🏗️ Arquitectura del Sistema

```mermaid
graph TB
    subgraph "📱 Cliente (React Native/Capacitor)"
        UI[UI Components]
        Screens[Screens]
        Services[Services]
        Utils[Utils]
        LocalStorage[(Local Storage<br/>Preferences API)]
        
        UI --> Screens
        Screens --> Services
        Screens --> Utils
        Services --> LocalStorage
    end
    
    subgraph "🌐 Capa de Comunicación"
        Discovery[Server Discovery<br/>Auto-descubrimiento]
        ApiService[API Service<br/>HTTP Client]
        AuthService[Auth Service<br/>JWT Management]
        
        Services --> Discovery
        Services --> ApiService
        Services --> AuthService
    end
    
    subgraph "🖥️ Backend (Node.js/Express)"
        API[REST API<br/>Express Router]
        Auth[Autenticación<br/>JWT + bcrypt]
        Controllers[Controladores]
        
        API --> Auth
        API --> Controllers
    end
    
    subgraph "💾 Base de Datos"
        DB[(PostgreSQL<br/>Users & Devices)]
    end
    
    subgraph "📱 Capacitor Plugins"
        Camera[Camera API]
        Geo[Geolocation API]
        QRScanner[QR Scanner<br/>html5-qrcode]
        
        Screens --> Camera
        Screens --> Geo
        Screens --> QRScanner
    end
    
    ApiService -->|HTTP REST| API
    AuthService -->|JWT Token| Auth
    Controllers -->|SQL Queries| DB
    
    style UI fill:#61dafb
    style Screens fill:#61dafb
    style Services fill:#61dafb
    style API fill:#68a063
    style DB fill:#336791
    style Camera fill:#f9a825
    style Geo fill:#f9a825
    style QRScanner fill:#f9a825
```

---

## 🔄 Flujo de Datos y Navegación

```mermaid
sequenceDiagram
    participant U as Usuario
    participant App as App.tsx<br/>(Context)
    participant Login as LoginScreen
    participant Auth as AuthService
    participant API as Backend API
    participant DB as PostgreSQL
    participant Home as HomeScreen
    participant QR as QRScannerScreen
    participant Device as DeviceDetailScreen

    U->>App: Abre aplicación
    App->>Login: Verifica autenticación
    
    alt No autenticado
        Login->>U: Muestra pantalla de login
        U->>Login: Ingresa credenciales
        Login->>Auth: login(email, password)
        Auth->>API: POST /api/auth/login
        API->>DB: Verifica credenciales
        DB-->>API: Usuario + token JWT
        API-->>Auth: {user, token}
        Auth->>App: Actualiza Context
        App->>Home: Navega a Home
    end
    
    U->>Home: Click "Escanear QR"
    Home->>QR: Navega a scanner
    QR->>QR: Activa cámara
    U->>QR: Escanea código QR
    QR->>API: GET /api/devices/:id
    API->>DB: Consulta dispositivo
    DB-->>API: Datos del dispositivo
    API-->>QR: Device data
    QR->>Device: Navega con datos
    Device->>U: Muestra información
    
    alt Actualizar dispositivo
        U->>Device: Edita información
        Device->>API: PUT /api/devices/:id
        API->>DB: Actualiza registro
        DB-->>API: Confirmación
        API-->>Device: Success
        Device->>U: Muestra confirmación
    end
```

---

## 🔐 Arquitectura de Autenticación

```mermaid
graph LR
    subgraph "Cliente"
        LoginForm[Formulario Login]
        AuthContext[Auth Context<br/>React Context API]
        LocalStore[(localStorage)]
    end
    
    subgraph "Backend"
        AuthEndpoint[/api/auth/login]
        JWT[JWT Service]
        BCrypt[bcrypt]
        UserDB[(users table)]
    end
    
    LoginForm -->|email, password| AuthEndpoint
    AuthEndpoint -->|hash password| BCrypt
    BCrypt -->|verify| UserDB
    UserDB -->|user data| JWT
    JWT -->|generate token| AuthEndpoint
    AuthEndpoint -->|{user, token}| AuthContext
    AuthContext -->|persist| LocalStore
    
    style AuthContext fill:#ffd700
    style JWT fill:#ff6347
    style UserDB fill:#336791
```

---

## 📊 Modelo de Datos

### Entidades Principales

#### User
```typescript
interface User {
  id: string;
  name: string;
  email: string;
  token: string;  // JWT
}
```

#### Device
```typescript
interface Device {
  cloudId: string;
  name: string;
  sector: string | null;
  latitude: number | null;
  longitude: number | null;
  enabled?: boolean;
  lastUpdated?: string;
}
```

---

## 🚀 Endpoints del Backend

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/health` | Health check del servidor |
| GET | `/api/discover` | Auto-descubrimiento del servidor |
| POST | `/api/auth/login` | Autenticación de usuario |
| GET | `/api/devices` | Lista de dispositivos |
| GET | `/api/devices/:id` | Detalle de un dispositivo |
| PUT | `/api/devices/:id` | Actualizar dispositivo |
| POST | `/api/devices` | Crear nuevo dispositivo |

---

## 📦 Patrones y Principios Arquitectónicos

### 1. **Context API Pattern**
- Gestión de estado global con React Context
- AuthContext para autenticación
- Evita prop drilling

### 2. **Service Layer Pattern**
- Separación de lógica de negocio
- `apiService.ts` - Comunicación HTTP
- `authService.ts` - Gestión de autenticación

### 3. **Component-Based Architecture**
- Componentes reutilizables (Button, Layout)
- Screens para cada vista principal
- Separación de concerns

### 4. **Offline-First**
- localStorage/Preferences API para persistencia
- Auto-descubrimiento de servidor en red local
- Capacidad de funcionar sin conexión

### 5. **Mobile-First**
- Capacitor para acceso nativo
- Responsive design
- Optimizado para dispositivos móviles

### 6. **RESTful API**
- Endpoints RESTful en backend
- JSON como formato de intercambio
- JWT para autenticación stateless

---

## 🔧 Configuración y Despliegue

### Frontend
```bash
npm run dev          # Desarrollo web
npm run build        # Build de producción
npm run build:android # Build Android + sync Capacitor
```

### Backend
```bash
npm start            # Producción
npm run dev          # Desarrollo con nodemon
```

---

## 🔍 Características Técnicas Destacadas

1. **Auto-descubrimiento de Servidor**: El cliente puede encontrar automáticamente el servidor en la red local
2. **Escaneo QR Nativo**: Usa Capacitor Camera API y html5-qrcode
3. **Geolocalización**: Integración con GPS del dispositivo
4. **Autenticación JWT**: Sistema de tokens seguros
5. **Encriptación de Contraseñas**: bcrypt para hashing
6. **TypeScript**: Tipado estático en toda la aplicación
7. **Hot Reload**: Vite para desarrollo rápido

---

## 📱 Plataformas Soportadas

- ✅ Android (nativo vía Capacitor)
- 🌐 Web (desarrollo)
- 📱 iOS (potencial, requiere configuración)

---

## 🎯 Arquitectura de Capas

```
┌─────────────────────────────────────┐
│         Presentación (UI)           │  React Components, Screens
├─────────────────────────────────────┤
│      Lógica de Negocio             │  Services, Utils, Contexts
├─────────────────────────────────────┤
│      Capa de Datos                 │  API Service, Local Storage
├─────────────────────────────────────┤
│      Plugins Nativos               │  Capacitor Plugins
├─────────────────────────────────────┤
│         Backend REST API           │  Express + Controllers
├─────────────────────────────────────┤
│      Base de Datos                 │  PostgreSQL
└─────────────────────────────────────┘
```

---

*Documento generado automáticamente el 3 de febrero de 2026*
