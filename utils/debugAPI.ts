// utils/debugAPI.ts
export async function testCertificatAPI() {
  try {
    const token = localStorage.getItem('access_token');
    
    if (!token) {
      console.error('❌ Pas de token trouvé');
      return;
    }
    
    console.log('🔑 Token:', token.substring(0, 20) + '...');
    
    // Test direct avec fetch
    const response = await fetch('http://localhost:8000/api/certificat/mes-demandes/', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('📡 Status:', response.status);
    console.log('📡 OK:', response.ok);
    
    const text = await response.text();
    console.log('📡 Response text:', text);
    
    try {
      const json = JSON.parse(text);
      console.log('📡 JSON:', json);
    } catch {
      console.log('📡 Not JSON');
    }
    
  } catch (error) {
    console.error('❌ Erreur test API:', error);
  }
}

// Appelez cette fonction dans la console du navigateur
// testCertificatAPI()