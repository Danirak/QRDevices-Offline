-- ================================================================================
-- ESQUEMA COMPLETO DE BASE DE DATOS: sqm_bh_dev
-- Generado: 27 de enero de 2026
-- Base de datos PostgreSQL en Azure
-- ================================================================================

-- Tabla de control de migraciones de Sequelize
CREATE TABLE "SequelizeMeta" (
    name VARCHAR(255) NOT NULL,
    PRIMARY KEY (name)
);

CREATE TABLE sequelizemeta (
    name VARCHAR(255) NOT NULL,
    PRIMARY KEY (name)
);

-- ================================================================================
-- TABLAS DE GESTIÓN DE SITIOS Y CENTROS
-- ================================================================================

-- Sitios/Sectores de SQM
CREATE TABLE sites (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    address VARCHAR(255),
    comment VARCHAR(255),
    enabled BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

-- Zonas
CREATE TABLE zones (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    comment VARCHAR(255),
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

-- Centros de Operaciones (COP)
CREATE TABLE cops (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    address VARCHAR(255),
    comment VARCHAR(255),
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

-- Pilas/Stacks
CREATE TABLE stacks (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    site_id INTEGER,
    comment VARCHAR(255),
    enabled BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    FOREIGN KEY (site_id) REFERENCES sites(id)
);

-- Productos
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    comment VARCHAR(255),
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

-- ================================================================================
-- TABLAS DE GESTIÓN DE DISPOSITIVOS IoT
-- ================================================================================

-- Modelos de dispositivos
CREATE TABLE model_devices (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    brand VARCHAR(255) NOT NULL,
    comment VARCHAR(255),
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

-- Dispositivos IoT
CREATE TABLE devices (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    cloud_id VARCHAR(255) NOT NULL,
    comment VARCHAR(255),
    enabled BOOLEAN NOT NULL DEFAULT true,
    model_id INTEGER NOT NULL,
    cop_id INTEGER NOT NULL,
    lora BOOLEAN DEFAULT false,
    pump VARCHAR(255) DEFAULT 'false',
    spool VARCHAR(255) DEFAULT 'false',
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    FOREIGN KEY (model_id) REFERENCES model_devices(id),
    FOREIGN KEY (cop_id) REFERENCES cops(id)
);

-- Datos IoT (almacenamiento de telemetría)
CREATE TABLE iotdata (
    id SERIAL PRIMARY KEY,
    device_id VARCHAR(255) NOT NULL,
    model VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    data JSONB NOT NULL,
    meta_data JSONB
);

-- Conexiones a la nube
CREATE TABLE cloud_connections (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    cloud_type VARCHAR(255) NOT NULL,
    connection VARCHAR(1000) NOT NULL,
    comment VARCHAR(255),
    enabled BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

-- ================================================================================
-- TABLAS DE PROCESOS
-- ================================================================================

CREATE TABLE processes (
    id SERIAL PRIMARY KEY,
    type_process VARCHAR(255) NOT NULL,
    enabled BOOLEAN NOT NULL DEFAULT true,
    device_id INTEGER NOT NULL,
    stack_id INTEGER NOT NULL,
    product_id INTEGER,
    zone_id INTEGER,
    comment VARCHAR(255),
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL,
    FOREIGN KEY (device_id) REFERENCES devices(id),
    FOREIGN KEY (stack_id) REFERENCES stacks(id),
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (zone_id) REFERENCES zones(id)
);

-- ================================================================================
-- TABLAS DE GESTIÓN DE ALERTAS
-- ================================================================================

-- Alertas configuradas
CREATE TABLE alerts (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    threshold DOUBLE PRECISION NOT NULL,
    date_start TIMESTAMP WITH TIME ZONE NOT NULL,
    date_end TIMESTAMP WITH TIME ZONE NOT NULL,
    operator VARCHAR(255) NOT NULL,
    enabled BOOLEAN NOT NULL DEFAULT true,
    device_id INTEGER NOT NULL,
    user VARCHAR(255) NOT NULL,
    type_alert VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL,
    drone_enabled BOOLEAN NOT NULL DEFAULT false,
    FOREIGN KEY (device_id) REFERENCES devices(id)
);

-- Histórico de alertas
CREATE TABLE alert_histories (
    id SERIAL PRIMARY KEY,
    alert_id INTEGER,
    device_id INTEGER,
    value_threshold VARCHAR(255),
    value_alert VARCHAR(255),
    status VARCHAR(255) NOT NULL,
    type_alert VARCHAR(255) NOT NULL,
    user VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL,
    FOREIGN KEY (alert_id) REFERENCES alerts(id),
    FOREIGN KEY (device_id) REFERENCES devices(id)
);

-- ================================================================================
-- TABLAS DE GESTIÓN DE DRONES
-- ================================================================================

-- Drones disponibles
CREATE TABLE drones (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    model VARCHAR(100),
    identifier VARCHAR(50),
    status VARCHAR(50) DEFAULT 'disponible',
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    enabled BOOLEAN NOT NULL DEFAULT true,
    comment VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    sector_id INTEGER,
    url_api VARCHAR(255),
    auth TEXT,
    FOREIGN KEY (sector_id) REFERENCES sites(id)
);

-- Logs de operaciones de drones
CREATE TABLE drone_logs (
    id SERIAL PRIMARY KEY,
    alert_id INTEGER NOT NULL,
    device_id INTEGER NOT NULL,
    target_latitude DOUBLE PRECISION NOT NULL,
    target_longitude DOUBLE PRECISION NOT NULL,
    drone_id INTEGER,
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    api_status_code INTEGER,
    api_response_body TEXT,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (alert_id) REFERENCES alerts(id),
    FOREIGN KEY (device_id) REFERENCES devices(id),
    FOREIGN KEY (drone_id) REFERENCES drones(id)
);

-- ================================================================================
-- TABLAS DE RUTAS DE DRONES
-- ================================================================================

-- Rutas definidas
CREATE TABLE routes (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    site_id INTEGER NOT NULL,
    description TEXT,
    total_distance NUMERIC(10,2),
    status VARCHAR(50) NOT NULL DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    drone_id INTEGER,
    FOREIGN KEY (site_id) REFERENCES sites(id),
    FOREIGN KEY (drone_id) REFERENCES drones(id)
);

-- Waypoints de rutas
CREATE TABLE route_waypoints (
    id SERIAL PRIMARY KEY,
    route_id INTEGER NOT NULL,
    stack_id INTEGER,
    order_index INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    distance_from_previous NUMERIC(10,2) DEFAULT 0,
    FOREIGN KEY (route_id) REFERENCES routes(id),
    FOREIGN KEY (stack_id) REFERENCES stacks(id)
);

-- Logs de rutas
CREATE TABLE route_logs (
    id SERIAL PRIMARY KEY,
    route_id INTEGER,
    action VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL,
    user_id INTEGER,
    details TEXT,
    error_message TEXT,
    processing_time_ms INTEGER,
    waypoint_count INTEGER,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    FOREIGN KEY (route_id) REFERENCES routes(id)
);

-- ================================================================================
-- TABLAS DE USUARIOS Y AUTENTICACIÓN
-- ================================================================================

-- Usuarios del sistema
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(255) NOT NULL,
    token VARCHAR(1500),
    remember_token VARCHAR(255),
    auth_type VARCHAR(255) NOT NULL,
    auth_token_expiration TIMESTAMP,
    email_verified_at TIMESTAMP,
    comment VARCHAR(255),
    enabled BOOLEAN NOT NULL DEFAULT true,
    alert BOOLEAN NOT NULL DEFAULT false,
    report BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

-- ================================================================================
-- ÍNDICES Y CONSTRAINTS RECOMENDADOS
-- ================================================================================

-- Índices para mejorar rendimiento de búsquedas
CREATE INDEX idx_devices_cloud_id ON devices(cloud_id);
CREATE INDEX idx_devices_enabled ON devices(enabled);
CREATE INDEX idx_iotdata_device_id ON iotdata(device_id);
CREATE INDEX idx_iotdata_created_at ON iotdata(created_at);
CREATE INDEX idx_alerts_device_id ON alerts(device_id);
CREATE INDEX idx_alerts_enabled ON alerts(enabled);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_drone_logs_status ON drone_logs(status);
CREATE INDEX idx_routes_status ON routes(status);

-- Constraint de unicidad para evitar duplicados
CREATE UNIQUE INDEX unique_devices_cloud_id ON devices(cloud_id);
CREATE UNIQUE INDEX unique_users_email ON users(email);

-- ================================================================================
-- COMENTARIOS SOBRE LA ESTRUCTURA
-- ================================================================================

-- Esta base de datos gestiona:
-- 1. Dispositivos IoT distribuidos en sitios/sectores de SQM
-- 2. Telemetría en tiempo real almacenada en formato JSONB
-- 3. Sistema de alertas basado en umbrales con soporte para drones
-- 4. Gestión de drones autónomos con rutas y waypoints
-- 5. Usuarios con diferentes roles y tipos de autenticación
-- 6. Procesos industriales vinculados a pilas/stacks y productos
-- 7. Trazabilidad completa con logs de operaciones

-- Tablas principales para QR Devices app:
-- - devices: Catálogo de dispositivos con cloud_id (QR), ubicación GPS
-- - users: Autenticación de usuarios
-- - iotdata: Datos de telemetría históricos y en tiempo real
-- - alerts: Configuración de alertas y notificaciones
