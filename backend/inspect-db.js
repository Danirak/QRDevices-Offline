import { pool } from './db.js';

async function inspectDatabase() {
  try {
    const tablesResult = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `);

    console.log('='.repeat(80));
    console.log('ESTRUCTURA DE BASE DE DATOS: sqm_bh_dev');
    console.log('='.repeat(80));

    for (const tableRow of tablesResult.rows) {
      const tableName = tableRow.table_name;
      
      const columnsResult = await pool.query(`
        SELECT 
          column_name, 
          data_type, 
          character_maximum_length,
          numeric_precision,
          numeric_scale,
          is_nullable, 
          column_default
        FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = $1 
        ORDER BY ordinal_position
      `, [tableName]);

      const pkResult = await pool.query(`
        SELECT a.attname as column_name
        FROM pg_index i
        JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = ANY(i.indkey)
        WHERE i.indrelid = $1::regclass AND i.indisprimary
      `, [tableName]);

      const fkResult = await pool.query(`
        SELECT
          kcu.column_name,
          ccu.table_name AS foreign_table_name,
          ccu.column_name AS foreign_column_name
        FROM information_schema.table_constraints AS tc
        JOIN information_schema.key_column_usage AS kcu
          ON tc.constraint_name = kcu.constraint_name
        JOIN information_schema.constraint_column_usage AS ccu
          ON ccu.constraint_name = tc.constraint_name
        WHERE tc.constraint_type = 'FOREIGN KEY' AND tc.table_name = $1
      `, [tableName]);

      console.log(`\n--- Tabla: ${tableName} ---`);
      console.log('Columnas:');
      columnsResult.rows.forEach(col => {
        let type = col.data_type.toUpperCase();
        if (col.character_maximum_length) type += `(${col.character_maximum_length})`;
        else if (col.numeric_precision) type += `(${col.numeric_precision}${col.numeric_scale ? ',' + col.numeric_scale : ''})`;
        
        const nullable = col.is_nullable === 'YES' ? 'NULL' : 'NOT NULL';
        const defaultVal = col.column_default ? `DEFAULT ${col.column_default}` : '';
        const isPK = pkResult.rows.some(pk => pk.column_name === col.column_name);
        const pk = isPK ? '[PK]' : '';
        const fk = fkResult.rows.find(f => f.column_name === col.column_name);
        const fkInfo = fk ? `[FK -> ${fk.foreign_table_name}.${fk.foreign_column_name}]` : '';
        
        console.log(`  ${col.column_name}: ${type} ${nullable} ${defaultVal} ${pk} ${fkInfo}`.trim());
      });
      
      if (pkResult.rows.length > 0) {
        console.log(`Primary Key: ${pkResult.rows.map(r => r.column_name).join(', ')}`);
      }
      if (fkResult.rows.length > 0) {
        console.log('Foreign Keys:');
        fkResult.rows.forEach(fk => {
          console.log(`  ${fk.column_name} -> ${fk.foreign_table_name}.${fk.foreign_column_name}`);
        });
      }
    }

    console.log('\n' + '='.repeat(80));
    await pool.end();
  } catch (error) {
    console.error('Error:', error);
    await pool.end();
  }
}

inspectDatabase();
