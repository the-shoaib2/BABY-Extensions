#!/bin/bash

# BABY-Extensions Environment Setup Script
# This script helps you set up environment variables for the project

echo "🚀 Setting up BABY-Extensions environment variables..."

# Check if .env file already exists
if [ -f ".env" ]; then
    echo "⚠️  .env file already exists. Do you want to overwrite it? (y/n)"
    read -r response
    if [[ "$response" =~ ^([yY][eE][sS]|[yY])$ ]]; then
        echo "📝 Overwriting existing .env file..."
    else
        echo "❌ Setup cancelled."
        exit 0
    fi
fi

# Create .env file from example
if [ -f "env.example" ]; then
    cp env.example .env
    echo "✅ Created .env file from env.example"
else
    echo "❌ env.example file not found. Creating basic .env file..."
    
    cat > .env << EOF
# BABY-Extensions Environment Variables

# Gemini CLI OAuth Configuration
GEMINI_OAUTH_CLIENT_ID=your_gemini_oauth_client_id_here
GEMINI_OAUTH_CLIENT_SECRET=your_gemini_oauth_client_secret_here
GEMINI_OAUTH_REDIRECT_URI=http://localhost:45289

# Google Cloud Configuration
GOOGLE_CLOUD_PROJECT=your_google_cloud_project_id

# API Keys (if needed for other providers)
OPENAI_API_KEY=your_openai_api_key_here
ANTHROPIC_API_KEY=your_anthropic_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here

# Development Configuration
NODE_ENV=development
DEBUG=baby-extensions:*

# VSCode Extension Configuration
VSCODE_EXTENSION_ID=baby-extensions
EOF
fi

echo ""
echo "📋 Environment variables have been set up!"
echo ""
echo "🔧 Next steps:"
echo "1. Edit the .env file with your actual API keys and credentials"
echo "2. Make sure .env is in your .gitignore (it should be already)"
echo "3. Restart your development server if it's running"
echo ""
echo "📝 Important: Never commit your .env file to version control!"
echo "   It contains sensitive information like API keys."
echo ""
echo "✅ Setup complete!" 