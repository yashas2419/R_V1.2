// Test email functionality
import { emailService } from './server/email-service.js';

async function testEmail() {
  console.log('🧪 Testing email functionality...');

  // Test with a simple email
  const success = await emailService.sendPasswordResetEmail(
    'adminsbdigital@gmail.com',
    'test-token-123',
    'Test User'
  );

  if (success) {
    console.log('✅ Email sent successfully!');
  } else {
    console.log('❌ Email sending failed');
  }
}

testEmail();
