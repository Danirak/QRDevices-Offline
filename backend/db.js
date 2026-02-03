import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

export const pool = new Pool({
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '5432'),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

export async function testConnection() {
  try {
    const client = await pool.connect();
    console.log('✓ Conexión exitosa a PostgreSQL');
    console.log(`✓ Base de datos: ${process.env.DB_NAME}`);
    client.release();
    return true;
  } catch (err) {
    console.error('✗ Error al conectar:', err.message);
    return false;
  }
}
