#!/bin/bash

# Service Testing Script
# Tests all three services to ensure they're running correctly

echo "🧪 Testing Reddit Business Insights Services"
echo "=============================================="
echo ""

# Test Frontend
echo "1️⃣ Testing Frontend (http://localhost:8080)..."
FRONTEND_STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8080)
if [ "$FRONTEND_STATUS" = "200" ]; then
    echo "   ✅ Frontend is running"
else
    echo "   ❌ Frontend is NOT running (Status: $FRONTEND_STATUS)"
fi
echo ""

# Test Reddit Worker
echo "2️⃣ Testing Reddit Worker (http://localhost:8787)..."
REDDIT_RESPONSE=$(curl -s -X POST http://localhost:8787 \
  -H "Content-Type: application/json" \
  -d '{"subreddit":"Entrepreneur","keyword":"startup"}' \
  -w "\n%{http_code}")

REDDIT_STATUS=$(echo "$REDDIT_RESPONSE" | tail -n 1)
if [ "$REDDIT_STATUS" = "200" ]; then
    echo "   ✅ Reddit Worker is running and responding"
else
    echo "   ⚠️  Reddit Worker status: $REDDIT_STATUS"
    echo "   Response: $(echo "$REDDIT_RESPONSE" | head -n -1)"
fi
echo ""

# Test Mistral Worker
echo "3️⃣ Testing Mistral Worker (http://localhost:8788)..."
MISTRAL_STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X POST http://localhost:8788 \
  -H "Content-Type: application/json" \
  -d '{"postContent":"Test post"}')

if [ "$MISTRAL_STATUS" = "200" ] || [ "$MISTRAL_STATUS" = "500" ]; then
    echo "   ✅ Mistral Worker is running (Status: $MISTRAL_STATUS)"
    if [ "$MISTRAL_STATUS" = "500" ]; then
        echo "   ℹ️  Note: 500 is expected if API key is invalid or quota exceeded"
    fi
else
    echo "   ❌ Mistral Worker is NOT responding (Status: $MISTRAL_STATUS)"
fi
echo ""

echo "=============================================="
echo "📊 Summary:"
echo ""
echo "Frontend:       http://localhost:8080"
echo "Reddit Worker:  http://localhost:8787"
echo "Mistral Worker: http://localhost:8788"
echo ""
echo "🌐 Open your browser to: http://localhost:8080"
echo ""
echo "🧪 Test Steps:"
echo "   1. Enter Subreddit: Entrepreneur"
echo "   2. Enter Keyword: pain point"
echo "   3. Click 'Search Pain Point Posts'"
echo "   4. Click 'Generate Plan' on any post"
echo ""
echo "=============================================="
