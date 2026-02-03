import { pool } from './db.js';
import bcrypt from 'bcrypt';

async function createTestUser() {
  try {
    // Verificar si ya existe un usuario
    const checkResult = await pool.query('SELECT id, email, name FROM users LIMIT 5');
    
    console.log('\n📋 Usuarios existentes en la base de datos:');
    console.log('='.repeat(60));
    
    if (checkResult.rows.length > 0) {
      checkResult.rows.forEach((user, idx) => {
        console.log(`${idx + 1}. Email: ${user.email}`);
        console.log(`   Nombre: ${user.name}`);
        console.log(`   ID: ${user.id}`);
        console.log('-'.repeat(60));
      });
      
      console.log('\n✅ Ya existen usuarios en la base de datos.');
      console.log('💡 Usa las credenciales de alguno de estos usuarios para hacer login.');
    } else {
      console.log('⚠️  No hay usuarios en la base de datos.');
      console.log('📝 Creando usuario de prueba...\n');
      
      const testEmail = 'admin@sqm.com';
      const testPassword = 'admin123';
      const hashedPassword = await bcrypt.hash(testPassword, 10);
      
      await pool.query(
        `INSERT INTO users (name, email, password, role, auth_type, enabled, alert, report, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())`,
        ['Administrador', testEmail, hashedPassword, 'admin', 'local', true, true, true]
      );
      
      console.log('✅ Usuario de prueba creado exitosamente!');
      console.log('='.repeat(60));
      console.log('📧 Email:    ', testEmail);
      console.log('🔑 Password: ', testPassword);
      console.log('='.repeat(60));
    }
    
    await pool.end();
  } catch (error) {
    console.error('❌ Error:', error.message);
    await pool.end();
    process.exit(1);
  }
}

createTestUser();
