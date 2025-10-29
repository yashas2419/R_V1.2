import fetch from 'node-fetch';

async function testAPI() {
  try {
    console.log('Testing API endpoint...');
    
    const url = 'http://localhost:5002/alt-api/timetables/class/Primary/1/A';
    console.log(`Fetching: ${url}`);
    
    const response = await fetch(url);
    console.log(`Status: ${response.status}`);
    
    if (!response.ok) {
      const error = await response.text();
      console.error('Error response:', error);
      return;
    }
    
    const data = await response.json();
    console.log(`\nReceived ${data.length} timetable entries`);
    
    if (data.length > 0) {
      console.log('\nFirst entry structure:');
      console.log(JSON.stringify(data[0], null, 2));
    }
    
  } catch (error) {
    console.error('Error testing API:', error);
  }
}

testAPI();
