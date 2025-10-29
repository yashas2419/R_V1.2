import { altDb } from '../alt-db.js';

async function updateGradeEnum() {
  try {
    console.log('Updating grade enum to include LKG, UKG, and grades 1-7...');
    
    // Add new values to the existing grade enum
    await altDb.execute(`
      ALTER TYPE grade ADD VALUE IF NOT EXISTS 'LKG';
    `);
    
    await altDb.execute(`
      ALTER TYPE grade ADD VALUE IF NOT EXISTS 'UKG';
    `);
    
    await altDb.execute(`
      ALTER TYPE grade ADD VALUE IF NOT EXISTS '1';
    `);
    
    await altDb.execute(`
      ALTER TYPE grade ADD VALUE IF NOT EXISTS '2';
    `);
    
    await altDb.execute(`
      ALTER TYPE grade ADD VALUE IF NOT EXISTS '3';
    `);
    
    await altDb.execute(`
      ALTER TYPE grade ADD VALUE IF NOT EXISTS '4';
    `);
    
    await altDb.execute(`
      ALTER TYPE grade ADD VALUE IF NOT EXISTS '5';
    `);
    
    await altDb.execute(`
      ALTER TYPE grade ADD VALUE IF NOT EXISTS '6';
    `);
    
    await altDb.execute(`
      ALTER TYPE grade ADD VALUE IF NOT EXISTS '7';
    `);
    
    await altDb.execute(`
      ALTER TYPE grade ADD VALUE IF NOT EXISTS '8';
    `);
    
    console.log('Grade enum updated successfully!');
    console.log('Available grades: LKG, UKG, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12');
    
    process.exit(0);
  } catch (error) {
    console.error('Error updating grade enum:', error);
    process.exit(1);
  }
}

updateGradeEnum();
