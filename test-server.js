// Quick test script to check if server is responding
import axios from 'axios';

const API_URL = 'http://localhost:5000';

async function testServer() {
  console.log('Testing server connection...\n');
  
  try {
    // Test root endpoint
    console.log('1. Testing root endpoint (/)...');
    const rootResponse = await axios.get(`${API_URL}/`);
    console.log('   ✅ Root endpoint works:', rootResponse.data);
  } catch (error) {
    console.log('   ❌ Root endpoint failed:', error.message);
  }
  
  try {
    // Test API endpoint
    console.log('\n2. Testing API endpoint (/api)...');
    const apiResponse = await axios.get(`${API_URL}/api`);
    console.log('   ✅ API endpoint works:', apiResponse.data);
  } catch (error) {
    if (error.response) {
      console.log('   ❌ API endpoint error:', error.response.status, error.response.data);
    } else {
      console.log('   ❌ API endpoint failed:', error.message);
    }
  }
  
  try {
    // Test auth endpoint
    console.log('\n3. Testing auth endpoint (/api/auth/login)...');
    const authResponse = await axios.post(`${API_URL}/api/auth/login`, {
      email: 'test@test.com',
      password: 'test'
    });
    console.log('   ✅ Auth endpoint works');
  } catch (error) {
    if (error.response) {
      console.log('   ⚠️  Auth endpoint responded (expected to fail with wrong credentials):', error.response.status);
      console.log('      This means the server is working correctly!');
    } else {
      console.log('   ❌ Auth endpoint failed:', error.message);
    }
  }
  
  console.log('\n✅ Server test complete!');
}

testServer().catch(console.error);
