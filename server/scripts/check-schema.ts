import { altDb } from '../alt-db.js';

async function checkSchema() {
  try {
    console.log('Checking database schema...');
    
    // Check if tables exist
    const tables = await altDb.execute(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name;
    `);
    
    console.log('Existing tables:');
    tables.rows.forEach((row: any) => {
      console.log('-', row.table_name);
    });
    
    // Check if users table has data
    const userCount = await altDb.execute('SELECT COUNT(*) as count FROM users');
    console.log('Users count:', userCount.rows[0].count);
    
    process.exit(0);
  } catch (error) {
    console.error('Error checking schema:', error);
    process.exit(1);
  }
}

checkSchema();



