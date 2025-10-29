import bcrypt from 'bcryptjs';
import { altDb } from '../alt-db.js';
import { users } from '../../shared/schema.js';
import { eq } from 'drizzle-orm';

async function updateAdminPassword() {
  try {
    console.log('Updating admin password...');
    
    const hashedPassword = await bcrypt.hash('sbdigital', 10);
    console.log('New password hash:', hashedPassword);
    
    const result = await altDb
      .update(users)
      .set({ password: hashedPassword })
      .where(eq(users.email, 'adminsbdigital@gmail.com'))
      .returning();
    
    if (result.length > 0) {
      console.log('Admin password updated successfully:', {
        id: result[0].id,
        email: result[0].email,
        username: result[0].username,
        role: result[0].role
      });
    } else {
      console.log('No user found to update');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error updating admin password:', error);
    process.exit(1);
  }
}

updateAdminPassword();



