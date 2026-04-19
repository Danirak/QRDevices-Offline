import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { pool, testConnection } from './db.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import os from 'os';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Función para obtener IPs de red
function getNetworkIPs() {
  const interfaces = os.networkInterfaces();
  const ips = [];
  
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      // Solo IPv4 y no localhost
      if (iface.family === 'IPv4' && !iface.internal) {
        ips.push(iface.address);
      }
    }
  }
  
  return ips;
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Discovery endpoint - para auto-descubrimiento
app.get('/api/discover', (req, res) => {
  const ips = getNetworkIPs();
  res.json({ 
    status: 'ok', 
    service: 'sqm-qr-backend',
    version: '1.0.0',
    ips: ips,
    timestamp: new Date().toISOString() 
  });
});

// Debug endpoint para verificar conexión desde la app
app.post('/api/debug/test', (req, res) => {
  console.log('🔍 DEBUG - Request recibido:', req.body);
  res.json({ 
    success: true, 
    message: 'Conexión exitosa desde la app',
    receivedData: req.body,
    timestamp: new Date().toISOString()
  });
});

// LOGIN
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  
  console.log('📥 Login request recibido:', { email, hasPassword: !!password });
  
  if (!email || !password) {
    console.log('❌ Email o password faltante');
    return res.status(400).json({ error: 'Email y contraseña requeridos' });
  }

  try {
    console.log(`🔍 Buscando usuario: ${email}`);
    const result = await pool.query(
      'SELECT id, email, password, name, role FROM users WHERE email = $1',
      [email.toLowerCase().trim()]
    );

    console.log(`📊 Usuarios encontrados: ${result.rows.length}`);

    if (result.rows.length === 0) {
      console.log('❌ Usuario no encontrado');
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const user = result.rows[0];
    console.log(`✅ Usuario encontrado: ${user.email}`);
    
    let isValid = false;

    try {
      isValid = await bcrypt.compare(password, user.password);
      console.log(`🔐 Bcrypt compare: ${isValid}`);
    } catch (err) {
      console.log('⚠️ Bcrypt falló, comparando directo');
      // Si falla bcrypt, comparar directo
      isValid = password === user.password;
      console.log(`🔓 Comparación directa: ${isValid}`);
    }

    if (!isValid) {
      console.log('❌ Password incorrecto');
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    console.log('✅ Login exitoso, generando token');
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    console.log('✅ Login completado exitosamente');
    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name || 'Usuario',
        role: user.role || 'user'
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

// Middleware para verificar token
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: 'Token no proporcionado' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    res.status(403).json({ error: 'Token inválido' });
  }
};

// GET device by cloudId
app.get('/api/devices/:cloudId', authMiddleware, async (req, res) => {
  const { cloudId } = req.params;

  try {
    const result = await pool.query(
      `SELECT 
         d.cloud_id as "cloudId", 
         d.name, 
         d.latitude, 
         d.longitude,
         d.enabled,
         s.name as sector
       FROM devices d
       LEFT JOIN processes p ON d.id = p.device_id
       LEFT JOIN stacks st ON p.stack_id = st.id
       LEFT JOIN sites s ON st.site_id = s.id
       WHERE d.cloud_id = $1
       LIMIT 1`,
      [cloudId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'ERROR- QR es invalido o dispositivo no existe' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get device error:', error);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

// GET all devices
app.get('/api/devices', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT 
         d.cloud_id as "cloudId", 
         d.name, 
         d.latitude, 
         d.longitude,
         d.enabled,
         s.name as sector
       FROM devices d
       LEFT JOIN processes p ON d.id = p.device_id
       LEFT JOIN stacks st ON p.stack_id = st.id
       LEFT JOIN sites s ON st.site_id = s.id
       WHERE d.enabled = true
       ORDER BY d.name`
    );
    res.json(result.rows);
  } catch (error) {
    console.error('List devices error:', error);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

// POST update location
app.post('/api/devices/:cloudId/location', authMiddleware, async (req, res) => {
  const { cloudId } = req.params;
  const { latitude, longitude, timestamp } = req.body;

  if (latitude === undefined || longitude === undefined) {
    return res.status(400).json({ error: 'Latitud y longitud requeridas' });
  }

  try {
    await pool.query(
      `UPDATE devices SET latitude = $1, longitude = $2 WHERE cloud_id = $3`,
      [latitude, longitude, cloudId]
    );

    res.json({ success: true, message: 'Ubicación actualizada' });
  } catch (error) {
    console.error('Update location error:', error);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

// POST batch update locations
app.post('/api/devices/batch-location', authMiddleware, async (req, res) => {
  const { devices } = req.body;

  console.log('📥 Batch location update request:', { deviceCount: devices?.length });

  if (!devices || !Array.isArray(devices) || devices.length === 0) {
    return res.status(400).json({ error: 'Se requiere un array de dispositivos' });
  }

  // Validar formato de cada dispositivo
  for (const device of devices) {
    if (!device.cloudId || device.latitude === undefined || device.longitude === undefined) {
      return res.status(400).json({ 
        error: 'Cada dispositivo debe tener cloudId, latitude y longitude' 
      });
    }
  }

  const results = {
    success: [],
    errors: []
  };

  // Usar transacción para atomicidad
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');

    console.log(`🔄 Procesando ${devices.length} dispositivos en batch...`);

    for (const device of devices) {
      try {
        // Primero verificar que el dispositivo existe
        const checkResult = await client.query(
          'SELECT id FROM devices WHERE cloud_id = $1',
          [device.cloudId]
        );

        if (checkResult.rows.length === 0) {
          results.errors.push({
            cloudId: device.cloudId,
            error: 'Dispositivo no encontrado'
          });
          console.log(`❌ Dispositivo no encontrado: ${device.cloudId}`);
          continue;
        }

        // Actualizar ubicación
        await client.query(
          'UPDATE devices SET latitude = $1, longitude = $2, updated_at = NOW() WHERE cloud_id = $3',
          [device.latitude, device.longitude, device.cloudId]
        );

        results.success.push(device.cloudId);
        console.log(`✅ Ubicación actualizada: ${device.cloudId}`);

      } catch (error) {
        results.errors.push({
          cloudId: device.cloudId,
          error: error.message || 'Error al actualizar'
        });
        console.error(`❌ Error actualizando ${device.cloudId}:`, error.message);
      }
    }

    await client.query('COMMIT');
    console.log(`✅ Batch completado: ${results.success.length} exitosos, ${results.errors.length} errores`);

    res.json({
      success: true,
      results: {
        processed: results.success.length,
        failed: results.errors.length,
        total: devices.length,
        successDevices: results.success,
        errors: results.errors
      }
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Batch transaction error:', error);
    res.status(500).json({ 
      error: 'Error en transacción batch',
      details: error.message 
    });
  } finally {
    client.release();
  }
});

// Start server
async function start() {
  const connected = await testConnection();
  if (!connected) {
    console.error('No se pudo conectar a la base de datos');
    process.exit(1);
  }

  app.listen(PORT, '0.0.0.0', () => {
    const ips = getNetworkIPs();
    console.log(`🚀 Backend corriendo en http://0.0.0.0:${PORT}`);
    console.log(`🌐 Accesible desde la red en:`);
    ips.forEach(ip => {
      console.log(`   http://${ip}:${PORT}`);
    });
  });
}

start();
