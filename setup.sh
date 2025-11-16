#!/bin/bash

# Reddit Business Insights - Setup Script
# This script helps you set up the development environment

set -e  # Exit on error

echo "🚀 Reddit Business Insights - Setup Script"
echo "=========================================="
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed. Please install Python 3 first."
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

echo "✅ Python 3 found: $(python3 --version)"
echo "✅ Node.js found: $(node --version)"
echo ""

# Create Python virtual environment
echo "📦 Creating Python virtual environment..."
python3 -m venv venv
echo "✅ Virtual environment created"
echo ""

# Activate virtual environment and install dependencies
echo "📦 Installing Python dependencies..."
source venv/bin/activate
pip install -q -r requirements.txt
echo "✅ Python dependencies installed"
echo ""

# Install Node.js dependencies
echo "📦 Installing Node.js dependencies..."
npm install
echo "✅ Node.js dependencies installed"
echo ""

# Check if wrangler is installed
if ! command -v wrangler &> /dev/null; then
    echo "📦 Installing Wrangler CLI globally..."
    npm install -g wrangler
    echo "✅ Wrangler CLI installed"
else
    echo "✅ Wrangler CLI already installed: $(wrangler --version)"
fi
echo ""

# Create .dev.vars template if it doesn't exist
if [ ! -f "workers/.dev.vars" ]; then
    echo "📝 Creating .dev.vars template..."
    cat > workers/.dev.vars << EOF
MISTRAL_API_KEY=your_mistral_api_key_here
EOF
    echo "✅ Created workers/.dev.vars"
    echo "⚠️  Please edit workers/.dev.vars and add your Mistral API key"
else
    echo "✅ workers/.dev.vars already exists"
fi
echo ""

# Initialize git if not already initialized
if [ ! -d ".git" ]; then
    echo "📝 Initializing git repository..."
    git init
    git add .
    git commit -m "Initial commit"
    echo "✅ Git repository initialized"
else
    echo "✅ Git repository already initialized"
fi
echo ""

echo "=========================================="
echo "✅ Setup complete!"
echo ""
echo "📋 Next steps:"
echo ""
echo "1. Get your Mistral AI API key from: https://console.mistral.ai"
echo "2. Edit workers/.dev.vars and add your API key"
echo "3. For local development, see LOCAL_DEV.md"
echo "4. For deployment, see DEPLOYMENT_GUIDE.md"
echo ""
echo "🚀 Quick start for local development:"
echo ""
echo "   Terminal 1: cd workers && wrangler dev --config wrangler-reddit.toml"
echo "   Terminal 2: cd workers && wrangler dev --config wrangler-mistral.toml --port 8788"
echo "   Terminal 3: cd frontend && python3 -m http.server 8080"
echo ""
echo "   Then open: http://localhost:8080"
echo ""
echo "=========================================="
