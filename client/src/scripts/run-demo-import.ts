#!/usr/bin/env node

/**
 * Demo Data Import Script
 * 
 * This script imports demo data directly into your Supabase database.
 * Run this script using: npm run demo-import
 * 
 * Make sure your VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set in your .env file
 */

import { importDemoData, checkDemoDataExists } from '../lib/import-demo-data';

async function runImport() {
  console.log('🚀 SchoolPilot Demo Data Import Script');
  console.log('=====================================\n');

  // Check existing data first
  console.log('📊 Checking existing data...');
  const existingData = await checkDemoDataExists();
  
  if (existingData.error) {
    console.error('❌ Error checking existing data:', existingData.error);
    process.exit(1);
  }

  console.log(`📈 Current database status:`);
  console.log(`   Students: ${existingData.studentsCount}`);
  console.log(`   Teachers: ${existingData.teachersCount}\n`);

  if (existingData.hasData) {
    console.log('⚠️  Database already contains data.');
    console.log('   This import will ADD to existing data (no duplicates will be created).\n');
  }

  // Import demo data
  console.log('📥 Starting demo data import...\n');
  const result = await importDemoData();

  if (result.success) {
    console.log('\n🎉 Demo data import completed successfully!');
    console.log(`✅ Imported ${result.studentsCount} students`);
    console.log(`✅ Imported ${result.teachersCount} teachers`);
    console.log('\n💡 You can now:');
    console.log('   • View the school hierarchy in the dashboard');
    console.log('   • Click on teacher names to see their details');
    console.log('   • Test the teacher form with enrollment-based filtering');
    console.log('   • Explore all the features we\'ve built!\n');
  } else {
    console.error('\n❌ Demo data import failed:');
    console.error(result.error);
    process.exit(1);
  }
}

// Run the import
runImport().catch((error) => {
  console.error('💥 Unexpected error:', error);
  process.exit(1);
});
