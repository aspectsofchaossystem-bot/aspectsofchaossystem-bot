const fs = require('fs');
async function test() {
  const token = (await (await fetch('http://localhost:3005/api/admin/auth/login', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({username: 'admin', password: 'admin123'})
  })).json()).token;

  const formData = new FormData();
  formData.append('plantName', 'Test Plant');
  
  // Create a dummy image
  fs.writeFileSync('test-img.png', Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64'));
  const blob = new Blob([fs.readFileSync('test-img.png')], { type: 'image/png' });
  formData.append('image', blob, 'test-img.png');
  
  const res = await fetch('http://localhost:3005/api/admin/plants', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
    body: formData
  });
  
  console.log('Status:', res.status);
  const text = await res.text();
  console.log('Response:', text);
}
test().catch(console.error);
