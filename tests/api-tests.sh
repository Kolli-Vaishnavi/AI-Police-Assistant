#!/bin/bash

# Police AI Assistant API Integration Tests
# This script tests the main API endpoints

BASE_URL="http://localhost:3001/api"
TOKEN=""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "======================================"
echo "Police AI Assistant API Tests"
echo "======================================"
echo ""

# Test 1: Health Check
echo -e "${YELLOW}Test 1: Health Check${NC}"
response=$(curl -s -w "\n%{http_code}" http://localhost:3001/health)
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')

if [ "$http_code" = "200" ]; then
    echo -e "${GREEN}✓ Health check passed${NC}"
    echo "$body" | jq '.'
else
    echo -e "${RED}✗ Health check failed (HTTP $http_code)${NC}"
    exit 1
fi
echo ""

# Test 2: User Registration
echo -e "${YELLOW}Test 2: User Registration${NC}"
response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Officer",
    "email": "test'$(date +%s)'@police.gov.in",
    "password": "password123",
    "role": "officer",
    "badge_number": "TEST001",
    "rank": "Constable"
  }')
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')

if [ "$http_code" = "201" ]; then
    echo -e "${GREEN}✓ Registration successful${NC}"
    echo "$body" | jq '.'
else
    echo -e "${RED}✗ Registration failed (HTTP $http_code)${NC}"
    echo "$body"
fi
echo ""

# Test 3: User Login
echo -e "${YELLOW}Test 3: User Login${NC}"
response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "officer1@police.gov.in",
    "password": "password123"
  }')
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')

if [ "$http_code" = "200" ]; then
    echo -e "${GREEN}✓ Login successful${NC}"
    TOKEN=$(echo "$body" | jq -r '.token')
    echo "Token: ${TOKEN:0:50}..."
else
    echo -e "${RED}✗ Login failed (HTTP $http_code)${NC}"
    echo "$body"
    exit 1
fi
echo ""

# Test 4: Get Current User
echo -e "${YELLOW}Test 4: Get Current User${NC}"
response=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/auth/me" \
  -H "Authorization: Bearer $TOKEN")
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')

if [ "$http_code" = "200" ]; then
    echo -e "${GREEN}✓ Get user successful${NC}"
    echo "$body" | jq '.user | {name, email, role, badge_number}'
else
    echo -e "${RED}✗ Get user failed (HTTP $http_code)${NC}"
    echo "$body"
fi
echo ""

# Test 5: Create Case
echo -e "${YELLOW}Test 5: Create Case${NC}"
response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/cases" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Case - API Integration",
    "description": "This is a test case created via API",
    "priority": "medium",
    "category": "Test",
    "incident_location": "Test Location",
    "incident_date": "'$(date -u +"%Y-%m-%dT%H:%M:%SZ")'"
  }')
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')

if [ "$http_code" = "201" ]; then
    echo -e "${GREEN}✓ Case creation successful${NC}"
    CASE_ID=$(echo "$body" | jq -r '.case.id')
    echo "$body" | jq '.case | {id, case_number, title, status}'
else
    echo -e "${RED}✗ Case creation failed (HTTP $http_code)${NC}"
    echo "$body"
fi
echo ""

# Test 6: List Cases
echo -e "${YELLOW}Test 6: List Cases${NC}"
response=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/cases?limit=5" \
  -H "Authorization: Bearer $TOKEN")
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')

if [ "$http_code" = "200" ]; then
    echo -e "${GREEN}✓ List cases successful${NC}"
    echo "$body" | jq '{total: .pagination.total, cases: .cases | length}'
else
    echo -e "${RED}✗ List cases failed (HTTP $http_code)${NC}"
    echo "$body"
fi
echo ""

# Test 7: Generate FIR
echo -e "${YELLOW}Test 7: Generate FIR with AI${NC}"
response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/fir/generate" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "transcription": "I want to report a test incident for API testing purposes.",
    "complainant_name": "Test Complainant",
    "complainant_phone": "9999999999",
    "incident_location": "Test Location"
  }')
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')

if [ "$http_code" = "200" ]; then
    echo -e "${GREEN}✓ FIR generation successful${NC}"
    FIR_ID=$(echo "$body" | jq -r '.firId')
    echo "$body" | jq '{firNumber, firId, saved}'
else
    echo -e "${RED}✗ FIR generation failed (HTTP $http_code)${NC}"
    echo "$body"
fi
echo ""

# Test 8: List FIRs
echo -e "${YELLOW}Test 8: List FIRs${NC}"
response=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/firs?limit=5" \
  -H "Authorization: Bearer $TOKEN")
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')

if [ "$http_code" = "200" ]; then
    echo -e "${GREEN}✓ List FIRs successful${NC}"
    echo "$body" | jq '{total: .pagination.total, firs: .firs | length}'
else
    echo -e "${RED}✗ List FIRs failed (HTTP $http_code)${NC}"
    echo "$body"
fi
echo ""

# Test 9: Vehicle Search
echo -e "${YELLOW}Test 9: Vehicle Search${NC}"
response=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/vehicle/search?plate=DL01" \
  -H "Authorization: Bearer $TOKEN")
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')

if [ "$http_code" = "200" ]; then
    echo -e "${GREEN}✓ Vehicle search successful${NC}"
    echo "$body" | jq '{vehicles: .vehicles | length}'
else
    echo -e "${RED}✗ Vehicle search failed (HTTP $http_code)${NC}"
    echo "$body"
fi
echo ""

# Test 10: Dashboard Statistics
echo -e "${YELLOW}Test 10: Dashboard Statistics${NC}"
response=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/cases/stats/dashboard" \
  -H "Authorization: Bearer $TOKEN")
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')

if [ "$http_code" = "200" ]; then
    echo -e "${GREEN}✓ Dashboard stats successful${NC}"
    echo "$body" | jq '{total, by_status: .by_status | length, recent_cases: .recent_cases | length}'
else
    echo -e "${RED}✗ Dashboard stats failed (HTTP $http_code)${NC}"
    echo "$body"
fi
echo ""

# Test 11: Update Case Status
if [ ! -z "$CASE_ID" ]; then
    echo -e "${YELLOW}Test 11: Update Case Status${NC}"
    response=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/cases/$CASE_ID" \
      -H "Authorization: Bearer $TOKEN" \
      -H "Content-Type: application/json" \
      -d '{
        "status": "investigating",
        "priority": "high"
      }')
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | sed '$d')

    if [ "$http_code" = "200" ]; then
        echo -e "${GREEN}✓ Case update successful${NC}"
        echo "$body" | jq '.case | {id, status, priority}'
    else
        echo -e "${RED}✗ Case update failed (HTTP $http_code)${NC}"
        echo "$body"
    fi
    echo ""
fi

# Test 12: Logout
echo -e "${YELLOW}Test 12: Logout${NC}"
response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/auth/logout" \
  -H "Authorization: Bearer $TOKEN")
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')

if [ "$http_code" = "200" ]; then
    echo -e "${GREEN}✓ Logout successful${NC}"
    echo "$body" | jq '.'
else
    echo -e "${RED}✗ Logout failed (HTTP $http_code)${NC}"
    echo "$body"
fi
echo ""

echo "======================================"
echo "All tests completed!"
echo "======================================"
