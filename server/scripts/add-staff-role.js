const { Pool } = require('pg');

// Update these with your database credentials
const pool = new Pool({
  user: 'your_username',
  host: 'localhost',
  database: 'your_database_name',
  password: 'your_password',
  port: 5432,
});

async function addStaffRole() {
  const client = await pool.connect();
  
  try {
    console.log('🚀 Starting staff role migration...');
    
    // Add 'staff' to the role enum
    await client.query(`ALTER TYPE role ADD VALUE IF NOT EXISTS 'staff'`);
    console.log('✅ Added "staff" role to enum');
    
    // Update existing non-teaching staff users
    const result = await client.query(`
      UPDATE users 
      SET role = 'staff' 
      WHERE id IN (
        SELECT u.id 
        FROM users u 
        INNER JOIN non_teaching_staff nts ON u.id = nts.user_id 
        WHERE u.role = 'admin'
      )
    `);
    
    console.log(`✅ Updated ${result.rowCount} users from 'admin' to 'staff' role`);
    console.log('🎉 Migration completed successfully!');
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

addStaffRole();
