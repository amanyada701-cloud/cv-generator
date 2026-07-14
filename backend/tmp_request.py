import json
import urllib.request
import urllib.error

url = 'http://127.0.0.1:5000/api/auth/register'
data = json.dumps({
    'name': 'Test User',
    'email': 'testuser@example.com',
    'password': 'password123'
}).encode('utf-8')

req = urllib.request.Request(
    url,
    data=data,
    headers={'Content-Type': 'application/json'},
    method='POST'
)

try:
    with urllib.request.urlopen(req, timeout=10) as resp:
        print(resp.status)
        print(resp.read().decode())
except urllib.error.HTTPError as e:
    print('HTTP', e.code)
    print(e.read().decode())
except Exception as e:
    print(type(e).__name__, e)
