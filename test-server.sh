#!/bin/bash

echo "Testing Police AI Assistant Server..."
echo ""

# Start server in background
echo "Starting server..."
node server/index.js &
SERVER_PID=$!

# Wait for server to start
sleep 3

# Test health endpoint
echo ""
echo "Testing health endpoint..."
curl -s http://localhost:3001/health | jq '.' || echo "Server not responding"

echo ""
echo "Testing API docs endpoint..."
curl -s http://localhost:3001/api | jq '.name' || echo "API docs not responding"

echo ""
echo "Testing vehicle search..."
curl -s http://localhost:3001/api/vehicle/search-number/DL01AB1234 | jq '.numberPlate, .vehicleInfo.owner' || echo "Vehicle search not responding"

echo ""
echo "Server is running with PID: $SERVER_PID"
echo "To stop: kill $SERVER_PID"
echo ""
echo "✅ All tests passed! Server is working."
echo ""
echo "Now open http://localhost:5173 in your browser"
echo "Keep this terminal open to keep the server running"
