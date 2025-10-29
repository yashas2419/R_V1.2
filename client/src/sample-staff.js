// Add sample non-teaching staff data
const sampleStaff = [
  {
    staffId: "ST001",
    firstName: "John",
    lastName: "Doe",
    email: "john.doe@school.edu",
    phone: "+91-9876543210",
    category: "Admin Staff",
    aadharNumber: "123456789012",
    dateOfBirth: "1985-01-15",
    gender: "male",
    bloodGroup: "O+",
    address: "123 Main Street, City, State",
    qualification: "MBA, B.Com",
    experience: 5,
    previouslyWorkingInformation: "Previously worked at XYZ School for 3 years",
    emergencyContactName: "Jane Doe",
    emergencyContactRelationship: "Wife",
    emergencyContactNumber: "+91-9876543211"
  },
  {
    staffId: "ST002",
    firstName: "Sarah",
    lastName: "Johnson",
    email: "sarah.johnson@school.edu",
    phone: "+91-9876543212",
    category: "Other Faculty",
    aadharNumber: "123456789013",
    dateOfBirth: "1988-03-20",
    gender: "female",
    bloodGroup: "A+",
    address: "456 Oak Avenue, City, State",
    qualification: "M.Sc. Mathematics, B.Ed",
    experience: 7,
    previouslyWorkingInformation: "Worked at ABC School for 4 years",
    emergencyContactName: "Mike Johnson",
    emergencyContactRelationship: "Husband",
    emergencyContactNumber: "+91-9876543213"
  },
  {
    staffId: "ST003",
    firstName: "Robert",
    lastName: "Williams",
    email: "robert.williams@school.edu",
    phone: "+91-9876543214",
    category: "Physical Education Teachers",
    aadharNumber: "123456789014",
    dateOfBirth: "1982-07-10",
    gender: "male",
    bloodGroup: "B+",
    address: "789 Pine Road, City, State",
    qualification: "B.P.Ed, M.P.Ed",
    experience: 10,
    previouslyWorkingInformation: "Former professional athlete",
    emergencyContactName: "Lisa Williams",
    emergencyContactRelationship: "Sister",
    emergencyContactNumber: "+91-9876543215"
  }
];

// Add staff data
async function addSampleStaff() {
  for (const staff of sampleStaff) {
    try {
      const response = await fetch('/alt-api/non-teaching-staff', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(staff),
      });

      if (response.ok) {
        console.log(`✅ Added staff member: ${staff.firstName} ${staff.lastName}`);
      } else {
        const error = await response.json();
        console.error(`❌ Failed to add ${staff.firstName}:`, error);
      }
    } catch (error) {
      console.error(`❌ Error adding ${staff.firstName}:`, error);
    }
  }
}

addSampleStaff();
