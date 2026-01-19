# API Examples - Police AI Assistant

This document provides practical examples for using the Police AI Assistant API.

## Test Credentials

```
Superadmin:
  Email: superadmin@police.gov.in
  Password: password123

Admin:
  Email: admin@police.gov.in
  Password: password123

Officer:
  Email: officer1@police.gov.in
  Password: password123

Dispatcher:
  Email: dispatcher@police.gov.in
  Password: password123

Public:
  Email: public@test.com
  Password: password123
```

## Authentication Flow

### 1. Login

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "officer1@police.gov.in",
    "password": "password123"
  }'
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": "24h",
  "user": {
    "id": 4,
    "name": "Vikram Singh",
    "email": "officer1@police.gov.in",
    "role": "officer",
    "station_id": 1,
    "badge_number": "OF001",
    "rank": "Inspector"
  }
}
```

### 2. Use Token in Subsequent Requests

```bash
TOKEN="your_token_here"

curl -X GET http://localhost:3001/api/auth/me \
  -H "Authorization: Bearer $TOKEN"
```

### 3. Refresh Token

```bash
curl -X POST http://localhost:3001/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "your_refresh_token_here"
  }'
```

## Case Management Examples

### Create a New Case

```bash
curl -X POST http://localhost:3001/api/cases \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Mobile Phone Theft at Market",
    "description": "Samsung Galaxy S21 stolen from complainant bag while shopping",
    "priority": "medium",
    "category": "Theft",
    "incident_date": "2024-01-20T15:30:00Z",
    "incident_location": "Connaught Place Market, New Delhi"
  }'
```

### List All Cases

```bash
# Basic list
curl -X GET "http://localhost:3001/api/cases" \
  -H "Authorization: Bearer $TOKEN"

# With filters
curl -X GET "http://localhost:3001/api/cases?status=open&priority=high&page=1&limit=10" \
  -H "Authorization: Bearer $TOKEN"

# Search cases
curl -X GET "http://localhost:3001/api/cases?search=theft" \
  -H "Authorization: Bearer $TOKEN"
```

### Get Case Details

```bash
curl -X GET "http://localhost:3001/api/cases/1" \
  -H "Authorization: Bearer $TOKEN"
```

### Update Case

```bash
curl -X PUT "http://localhost:3001/api/cases/1" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "investigating",
    "priority": "high",
    "description": "Updated description with new evidence"
  }'
```

### Assign Officer to Case

```bash
curl -X POST "http://localhost:3001/api/cases/1/assign" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 5,
    "role_in_case": "assisting_officer"
  }'
```

### Get Dashboard Statistics

```bash
curl -X GET "http://localhost:3001/api/cases/stats/dashboard" \
  -H "Authorization: Bearer $TOKEN"
```

## FIR Management Examples

### Generate FIR with AI

```bash
# Without authentication (public access)
curl -X POST http://localhost:3001/api/fir/generate \
  -H "Content-Type: application/json" \
  -d '{
    "transcription": "I want to report a theft. My mobile phone Samsung Galaxy S21 was stolen from my bag at Connaught Place market around 3 PM today. The phone is black in color. I was shopping when I noticed it missing from my bag.",
    "complainant_name": "Rahul Verma",
    "complainant_phone": "9876543220",
    "complainant_address": "Dwarka Sector 10, New Delhi",
    "incident_location": "Connaught Place Market, New Delhi"
  }'

# With authentication (saves to database)
curl -X POST http://localhost:3001/api/fir/generate \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "transcription": "I want to report a theft...",
    "complainant_name": "Rahul Verma",
    "complainant_phone": "9876543220",
    "incident_location": "Connaught Place Market"
  }'
```

### List FIRs

```bash
# All FIRs
curl -X GET "http://localhost:3001/api/firs" \
  -H "Authorization: Bearer $TOKEN"

# Filter by status
curl -X GET "http://localhost:3001/api/firs?status=filed&page=1&limit=20" \
  -H "Authorization: Bearer $TOKEN"
```

### Get FIR Details

```bash
curl -X GET "http://localhost:3001/api/firs/1" \
  -H "Authorization: Bearer $TOKEN"
```

### Update FIR Status

```bash
curl -X PATCH "http://localhost:3001/api/firs/1/status" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "investigating"
  }'
```

### Link FIR to Case

```bash
curl -X POST "http://localhost:3001/api/firs/1/link-case" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "case_id": 1
  }'
```

## Vehicle Identification Examples

### Identify Vehicle from Image

```bash
curl -X POST http://localhost:3001/api/vehicle/identify \
  -H "Authorization: Bearer $TOKEN" \
  -F "image=@/path/to/vehicle-image.jpg"
```

### Search Vehicle Registry

```bash
# Search by plate number
curl -X GET "http://localhost:3001/api/vehicle/search?plate=DL01AB" \
  -H "Authorization: Bearer $TOKEN"

# Search by owner
curl -X GET "http://localhost:3001/api/vehicle/search?owner=Rajesh" \
  -H "Authorization: Bearer $TOKEN"

# Search by status
curl -X GET "http://localhost:3001/api/vehicle/search?status=stolen" \
  -H "Authorization: Bearer $TOKEN"
```

### Get Stolen Vehicles

```bash
curl -X GET "http://localhost:3001/api/vehicle/stolen" \
  -H "Authorization: Bearer $TOKEN"
```

## Legal Query Assistant Examples

### Ask Legal Question

```bash
curl -X POST http://localhost:3001/api/legal/query \
  -H "Content-Type: application/json" \
  -d '{
    "question": "What IPC section applies to mobile phone theft?",
    "history": []
  }'
```

### Continue Conversation

```bash
curl -X POST http://localhost:3001/api/legal/query \
  -H "Content-Type: application/json" \
  -d '{
    "question": "What is the punishment for this offense?",
    "history": [
      {
        "role": "user",
        "content": "What IPC section applies to mobile phone theft?"
      },
      {
        "role": "assistant",
        "content": "Mobile phone theft falls under IPC Section 379..."
      }
    ]
  }'
```

## Case Summarizer Examples

### Analyze Document

```bash
curl -X POST http://localhost:3001/api/case/summarize \
  -H "Authorization: Bearer $TOKEN" \
  -F "document=@/path/to/case-document.pdf"
```

## Duty Scheduler Examples

### Generate Schedule

```bash
curl -X POST http://localhost:3001/api/schedule/generate \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "officers": [
      "Vikram Singh",
      "Lakshmi Iyer",
      "Arjun Reddy",
      "Meera Nair"
    ],
    "holidays": [
      "2024-01-26",
      "2024-03-08"
    ],
    "workload": "medium",
    "startDate": "2024-01-20",
    "duration": 7
  }'
```

## Complete Workflow Example

### Scenario: Report a theft, create case, assign officer

```bash
# Step 1: Login as officer
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "officer1@police.gov.in",
    "password": "password123"
  }')

TOKEN=$(echo $LOGIN_RESPONSE | jq -r '.token')
echo "Logged in with token: ${TOKEN:0:50}..."

# Step 2: Generate FIR
FIR_RESPONSE=$(curl -s -X POST http://localhost:3001/api/fir/generate \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "transcription": "I want to report a theft. My laptop was stolen from my car.",
    "complainant_name": "John Doe",
    "complainant_phone": "9876543210",
    "incident_location": "Parking Lot, Connaught Place"
  }')

FIR_ID=$(echo $FIR_RESPONSE | jq -r '.firId')
FIR_NUMBER=$(echo $FIR_RESPONSE | jq -r '.firNumber')
echo "FIR created: $FIR_NUMBER (ID: $FIR_ID)"

# Step 3: Create case
CASE_RESPONSE=$(curl -s -X POST http://localhost:3001/api/cases \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Laptop Theft from Vehicle",
    "description": "Laptop stolen from parked car",
    "priority": "medium",
    "category": "Theft",
    "incident_location": "Parking Lot, Connaught Place"
  }')

CASE_ID=$(echo $CASE_RESPONSE | jq -r '.case.id')
CASE_NUMBER=$(echo $CASE_RESPONSE | jq -r '.case.case_number')
echo "Case created: $CASE_NUMBER (ID: $CASE_ID)"

# Step 4: Link FIR to case
LINK_RESPONSE=$(curl -s -X POST "http://localhost:3001/api/firs/$FIR_ID/link-case" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"case_id\": $CASE_ID
  }")

echo "FIR linked to case"

# Step 5: Assign another officer
ASSIGN_RESPONSE=$(curl -s -X POST "http://localhost:3001/api/cases/$CASE_ID/assign" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 5,
    "role_in_case": "assisting_officer"
  }')

echo "Officer assigned to case"

# Step 6: Update case status
UPDATE_RESPONSE=$(curl -s -X PUT "http://localhost:3001/api/cases/$CASE_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "investigating"
  }')

echo "Case status updated to investigating"

# Step 7: Get case details
CASE_DETAILS=$(curl -s -X GET "http://localhost:3001/api/cases/$CASE_ID" \
  -H "Authorization: Bearer $TOKEN")

echo "Case details:"
echo $CASE_DETAILS | jq '.case | {case_number, title, status, assigned_officers, firs}'
```

## Error Handling Examples

### Handle 401 Unauthorized

```bash
# Request without token
curl -X GET http://localhost:3001/api/cases \
  -H "Authorization: Bearer invalid_token"

# Response:
# {
#   "error": "Invalid token"
# }
```

### Handle 403 Forbidden

```bash
# Public user trying to create case
curl -X POST http://localhost:3001/api/cases \
  -H "Authorization: Bearer $PUBLIC_USER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Case"
  }'

# Response:
# {
#   "error": "Insufficient permissions",
#   "required": ["superadmin", "admin", "officer"],
#   "current": "public"
# }
```

### Handle 400 Validation Error

```bash
# Missing required fields
curl -X POST http://localhost:3001/api/cases \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "description": "Missing title field"
  }'

# Response:
# {
#   "error": "Validation failed",
#   "details": [
#     {
#       "field": "title",
#       "message": "Title is required"
#     }
#   ]
# }
```

## Rate Limiting

The API has rate limiting enabled (100 requests per 15 minutes by default).

```bash
# After exceeding rate limit:
# HTTP 429 Too Many Requests
# {
#   "error": "Too many requests from this IP, please try again later."
# }
```

## Pagination

Most list endpoints support pagination:

```bash
# Get page 2 with 50 items per page
curl -X GET "http://localhost:3001/api/cases?page=2&limit=50" \
  -H "Authorization: Bearer $TOKEN"

# Response includes pagination info:
# {
#   "cases": [...],
#   "pagination": {
#     "page": 2,
#     "limit": 50,
#     "total": 150,
#     "pages": 3
#   }
# }
```

## Tips for Testing

1. **Use jq for JSON formatting**: `curl ... | jq '.'`
2. **Save tokens to variables**: `TOKEN=$(curl ... | jq -r '.token')`
3. **Use the test script**: `./tests/api-tests.sh`
4. **Check logs**: Server logs show all requests in development mode
5. **Use Postman/Insomnia**: Import the API endpoints for easier testing

## Postman Collection

You can import these examples into Postman by creating a collection with the following structure:

1. Create environment variables:
   - `base_url`: http://localhost:3001/api
   - `token`: (will be set after login)

2. Add a pre-request script to automatically use the token:
   ```javascript
   pm.request.headers.add({
     key: 'Authorization',
     value: 'Bearer ' + pm.environment.get('token')
   });
   ```

3. Add a test script to save the token after login:
   ```javascript
   if (pm.response.code === 200 && pm.response.json().token) {
     pm.environment.set('token', pm.response.json().token);
   }
   ```
