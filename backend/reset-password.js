import { pool } from './db.js';
import bcrypt from 'bcrypt';

async function resetPassword() {
  try {
    const email = 'admin@sqm.com';
    const newPassword = 'admin123';
    
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    const result = await pool.query(
      'UPDATE users SET password = $1, updated_at = NOW() WHERE email = $2 RETURNING id, email, name',
      [hashedPassword, email]
    );
    
    if (result.rows.length > 0) {
      console.log('\n✅ Contraseña actualizada exitosamente!');
      console.log('='.repeat(60));
      console.log('👤 Usuario:  ', result.rows[0].name);
      console.log('📧 Email:    ', result.rows[0].email);
      console.log('🔑 Password: ', newPassword);
      console.log('='.repeat(60));
    } else {
      console.log('❌ No se encontró el usuario');
    }
    
    await pool.end();
  } catch (error) {
    console.error('❌ Error:', error.message);
    await pool.end();
    process.exit(1);
  }
}

resetPassword();
