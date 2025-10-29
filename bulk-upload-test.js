// Detailed bulk upload test with comprehensive logging
// Using built-in fetch API (Node.js 18+)

async function testBulkUploadWithDetailedLogs() {
  console.log('🧪 TESTING BULK UPLOAD WITH DETAILED LOGGING');
  console.log('==========================================');

  const timestamp = Date.now();
  const studentData = [
    {
      studentId: `TEST${timestamp}`,
      firstName: "UDAY",
      lastName: "KIRAN",
      email: `test${timestamp}@school.edu`,
      phone: "9876543210",
      category: "PUC",
      grade: "11",
      section: "B",
      nationality: "Indian",
      placeOfBirth: "Delhi",
      motherTongue: "Hindi",
      religion: "Hindu",
      caste: "OBC",
      aadharNumber: "987654321098",
      previousSchoolName: "XYZ School",
      previousSchoolAddress: "789 Pine St, Delhi",
      reasonForTransfer: "Better facilities",
      fatherName: "Michael Smith",
      fatherOccupation: "Doctor",
      fatherPhone: "9876543210",
      fatherEmail: "michael.smith@example.com",
      motherName: "Sarah Smith",
      motherOccupation: "Nurse",
      motherPhone: "1234567890",
      motherEmail: "sarah.smith@example.com",
      guardianName: "Michael Smith",
      guardianPhone: "9876543210",
      guardianEmail: "michael.smith@example.com",
      guardianRelationship: "Father",
      // dateOfBirth: "2014-03-20",
      gender: "female",
      address: "321 Elm St, Delhi",
      bloodGroup: "B+",
      rollNumber: 5,
      isActive: true
    }
  ];

  console.log('📤 ORIGINAL STUDENT DATA:');
  console.log(JSON.stringify(studentData[0], null, 2));
  console.log('');

  try {
    console.log('🌐 SENDING REQUEST TO: https://schoolerp.sbdmart.com/api/students/bulk');
    console.log('📦 REQUEST PAYLOAD:');
    console.log(JSON.stringify({ students: studentData }, null, 2));
    console.log('');

    const response = await fetch('https://schoolerp.sbdmart.com/api/students/bulk', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ students: studentData })
    });

    console.log('📥 RESPONSE STATUS:', response.status);
    console.log('📥 RESPONSE STATUS TEXT:', response.statusText);
    console.log('📥 RESPONSE HEADERS:');
    for (const [key, value] of response.headers.entries()) {
      console.log(`   ${key}: ${value}`);
    }
    console.log('');

    const result = await response.json();
    console.log('📥 RESPONSE BODY:');
    console.log(JSON.stringify(result, null, 2));
    console.log('');

    if (response.ok) {
      console.log('✅ BULK UPLOAD SUCCESSFUL!');
    } else {
      console.log('❌ BULK UPLOAD FAILED!');
      console.log('🔍 ERROR DETAILS:');
      if (result.results && result.results.failed && result.results.failed.length > 0) {
        result.results.failed.forEach((fail, index) => {
          console.log(`❌ FAILED STUDENT ${index + 1}:`);
          console.log(`   Student ID: ${fail.studentId}`);
          console.log(`   Error: ${fail.error}`);
          if (fail.details) {
            console.log(`   Details: ${JSON.stringify(fail.details, null, 2)}`);
          }
          if (fail.stack) {
            console.log(`   Stack: ${fail.stack}`);
          }
          console.log('');
        });
      }
    }

  } catch (error) {
    console.error('❌ NETWORK ERROR:', error.message);
    if (error.cause) {
      console.error('❌ Error cause:', error.cause);
    }
    if (error.stack) {
      console.error('❌ Stack trace:');
      console.error(error.stack);
    }
  }
}

// Run the test
console.log('🚀 STARTING BULK UPLOAD TEST...\n');
testBulkUploadWithDetailedLogs().then(() => {
  console.log('\n🏁 TEST COMPLETED');
}).catch((error) => {
  console.error('\n💥 TEST FAILED:', error.message);
  if (error.stack) {
    console.error('Stack trace:');
    console.error(error.stack);
  }
});
