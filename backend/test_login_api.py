import requests

base = 'http://127.0.0.1:5000/api'
print('health', requests.get(base + '/health').status_code, requests.get(base + '/health').text)

reg = requests.post(base + '/auth/register', json={'name':'Test User','email':'testuser@example.com','password':'StrongPass123'})
print('register', reg.status_code, reg.text)
if reg.ok:
    login = requests.post(base + '/auth/login', json={'email':'testuser@example.com','password':'StrongPass123'})
    print('login', login.status_code, login.text)
