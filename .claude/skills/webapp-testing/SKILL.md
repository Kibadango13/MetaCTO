---
name: webapp-testing
description: Test the running web application end-to-end. Use to verify the full user flow works - register, login, create features, vote, comment.
user-invocable: true
---

# Web App End-to-End Testing

Test the full application flow using curl commands against the running backend.

## Prerequisites
- Backend running at http://localhost:8000
- Frontend running at http://localhost:3000

## Test Flow

### 1. Health Check
```bash
curl -s http://localhost:8000/api/health | python3 -m json.tool
```

### 2. Register a User
```bash
curl -s -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@demo.com","username":"demo_user","password":"Demo@Pass1","first_name":"Demo","last_name":"User"}' | python3 -m json.tool
```

### 3. Login
```bash
TOKEN=$(curl -s -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@demo.com","password":"Demo@Pass1"}' | python3 -c "import sys,json; print(json.load(sys.stdin)['access_token'])")
echo "Token: $TOKEN"
```

### 4. Create a Feature
```bash
curl -s -X POST http://localhost:8000/api/features \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"title":"Dark Mode Support","description":"Add a dark theme toggle to reduce eye strain during night sessions","category":"ui"}' | python3 -m json.tool
```

### 5. List Features
```bash
curl -s "http://localhost:8000/api/features?sort_by=newest" \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool
```

### 6. Vote on a Feature
```bash
curl -s -X POST http://localhost:8000/api/features/1/vote \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool
```

### 7. Add a Comment
```bash
curl -s -X POST http://localhost:8000/api/features/1/comments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"body":"Great idea! This would really help with late-night coding."}' | python3 -m json.tool
```

### 8. Check Stats
```bash
curl -s http://localhost:8000/api/features/stats \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool
```

## Verify Frontend
- Open http://localhost:3000/auth/register — create account
- Open http://localhost:3000/auth/login — sign in
- Open http://localhost:3000/features — see feature board
- Click "Submit Idea" — create a feature
- Click the vote button — vote on a feature
- Click a feature card — see detail + comments
