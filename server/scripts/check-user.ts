import { altDb } from '../alt-db.js';
import { users } from '../../shared/schema.js';
import { eq } from 'drizzle-orm';

async function checkUser() {
  try {
    console.log('Checking admin user...');
    
    const user = await altDb.select().from(users).where(eq(users.email, 'adminsbdigital@gmail.com')).limit(1);
    
    if (user.length === 0) {
      console.log('Admin user not found');
    } else {
      console.log('Admin user found:', {
        id: user[0].id,
        email: user[0].email,
        username: user[0].username,
        role: user[0].role,
        passwordHash: user[0].password.substring(0, 20) + '...'
      });
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error checking user:', error);
    process.exit(1);
  }
}

checkUser();
