import bcrypt from 'bcryptjs';
import { altDb } from '../alt-db.js';
import { users } from '../../shared/schema.js';

async function createAdmin() {
  try {
    console.log('Creating admin user...');
    
    const hashedPassword = await bcrypt.hash('sbdigital', 10);
    
    const adminUser = {
      email: 'adminsbdigital@gmail.com',
      username: 'admin',
      password: hashedPassword,
      role: 'admin' as const,
      firstName: 'Admin',
      lastName: 'User',
      isActive: true
    };

    const result = await altDb.insert(users).values(adminUser).returning();
    
    console.log('Admin user created successfully:', {
      id: result[0].id,
      email: result[0].email,
      username: result[0].username,
      role: result[0].role
    });
    
    process.exit(0);
  } catch (error) {
    console.error('Error creating admin user:', error);
    process.exit(1);
  }
}

createAdmin();

