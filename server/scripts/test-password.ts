import bcrypt from 'bcryptjs';
import { altDb } from '../alt-db.js';
import { users } from '../../shared/schema.js';
import { eq } from 'drizzle-orm';

async function testPassword() {
  try {
    console.log('Testing password...');
    
    const user = await altDb.select().from(users).where(eq(users.email, 'adminsbdigital@gmail.com')).limit(1);
    
    if (user.length === 0) {
      console.log('User not found');
      return;
    }
    
    const storedHash = user[0].password;
    const testPassword = 'sbdigital';
    
    console.log('Stored hash:', storedHash);
    console.log('Testing password:', testPassword);
    
    const isValid = await bcrypt.compare(testPassword, storedHash);
    console.log('Password is valid:', isValid);
    
    // Also test creating a new hash
    const newHash = await bcrypt.hash(testPassword, 10);
    console.log('New hash:', newHash);
    console.log('New hash matches:', await bcrypt.compare(testPassword, newHash));
    
    process.exit(0);
  } catch (error) {
    console.error('Error testing password:', error);
    process.exit(1);
  }
}

testPassword();



