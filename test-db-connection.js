// Database connection test script
const { Pool } = require('pg');
require('dotenv').config();

async function testDatabaseConnection() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL || process.env.ALT_DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
  });

  try {
    console.log('🔄 Testing database connection...');

    // Test basic connection
    const client = await pool.connect();
    console.log('✅ Successfully connected to database');

    // Test query
    const result = await client.query('SELECT table_name FROM information_schema.tables WHERE table_schema = \'public\' LIMIT 5');
    console.log('📊 Database tables found:', result.rows.length);

    if (result.rows.length > 0) {
      console.log('📋 Tables:', result.rows.map(row => row.table_name));
    }

    // Test specific tables
    const tablesToCheck = ['users', 'students', 'teachers', 'non_teaching_staff'];
    for (const table of tablesToCheck) {
      try {
        const countResult = await client.query(`SELECT COUNT(*) as count FROM ${table}`);
        console.log(`📈 ${table}: ${countResult.rows[0].count} records`);
      } catch (error) {
        console.log(`❌ ${table}: Table not found or error`);
      }
    }

    client.release();
    console.log('✅ Database connection test completed successfully');
    console.log('🎉 Your website is connected to the local database!');

  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    console.log('💡 Check your DATABASE_URL in .env file');
    console.log('💡 Make sure PostgreSQL is running on localhost:5432');
    console.log('💡 Verify database "schoolpilot" exists');
  } finally {
    await pool.end();
  }
}

testDatabaseConnection();
