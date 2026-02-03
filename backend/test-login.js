import { pool } from './db.js';
import bcrypt from 'bcrypt';

async function testLogin() {
  try {
    const email = 'admin@sqm.com';
    const passwordToTest = 'admin123';
    
    console.log('\n🔍 Verificando usuario en la base de datos...');
    console.log('Email:', email);
    console.log('Password a probar:', passwordToTest);
    console.log('='.repeat(70));
    
    const result = await pool.query(
      'SELECT id, email, password, name FROM users WHERE email = $1',
      [email.toLowerCase().trim()]
    );

    if (result.rows.length === 0) {
      console.log('❌ Usuario no encontrado');
      await pool.end();
      return;
    }

    const user = result.rows[0];
    console.log('\n✅ Usuario encontrado:');
    console.log('  ID:', user.id);
    console.log('  Email:', user.email);
    console.log('  Nombre:', user.name);
    console.log('  Password (hash):', user.password.substring(0, 50) + '...');
    console.log('  Longitud del hash:', user.password.length);
    
    // Verificar si es un hash de bcrypt (empiezan con $2b$ o $2a$)
    const isBcryptHash = user.password.startsWith('$2b$') || user.password.startsWith('$2a$');
    console.log('  ¿Es hash de bcrypt?:', isBcryptHash ? '✅ SÍ' : '❌ NO (texto plano)');
    
    console.log('\n🔐 Probando login...');
    
    let isValid = false;
    
    if (isBcryptHash) {
      try {
        isValid = await bcrypt.compare(passwordToTest, user.password);
        console.log('  Bcrypt compare resultado:', isValid ? '✅ VÁLIDO' : '❌ INVÁLIDO');
      } catch (err) {
        console.log('  ⚠️ Error en bcrypt:', err.message);
        isValid = passwordToTest === user.password;
        console.log('  Comparación directa:', isValid ? '✅ VÁLIDO' : '❌ INVÁLIDO');
      }
    } else {
      // Texto plano
      isValid = passwordToTest === user.password;
      console.log('  Comparación de texto plano:', isValid ? '✅ VÁLIDO' : '❌ INVÁLIDO');
    }
    
    console.log('\n' + '='.repeat(70));
    if (isValid) {
      console.log('✅✅✅ LOGIN EXITOSO ✅✅✅');
      console.log('Las credenciales son correctas.');
    } else {
      console.log('❌❌❌ LOGIN FALLIDO ❌❌❌');
      console.log('Las credenciales NO coinciden.');
      console.log('\n💡 Solución: Ejecuta el script reset-password.js de nuevo');
    }
    console.log('='.repeat(70));
    
    await pool.end();
  } catch (error) {
    console.error('❌ Error:', error.message);
    await pool.end();
    process.exit(1);
  }
}

testLogin();
