# Environment Variables Setup

This document explains how to set up environment variables for the BABY-Extensions project.

## Quick Setup

1. **Copy the example file**: `cp env.example .env`
2. **Edit the .env file** with your actual API keys and credentials
3. **Restart your development server** if it's running

## Environment Variables

### Required for Gemini CLI

These variables are needed if you want to use the Gemini CLI functionality:

```bash
# Gemini CLI OAuth Configuration
GEMINI_OAUTH_CLIENT_ID=your_actual_client_id
GEMINI_OAUTH_CLIENT_SECRET=your_actual_client_secret
GEMINI_OAUTH_REDIRECT_URI=http://localhost:45289

# Google Cloud Configuration
GOOGLE_CLOUD_PROJECT=your_google_cloud_project_id
```

### Optional API Keys

These are optional and only needed if you're using specific AI providers:

```bash
# Additional API Keys (if needed for other providers)
OPENAI_API_KEY=your_openai_api_key_here
ANTHROPIC_API_KEY=your_anthropic_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here
```

### Development Configuration

```bash
# Development Configuration
NODE_ENV=development
DEBUG=baby-extensions:*

# VSCode Extension Configuration
VSCODE_EXTENSION_ID=baby-extensions
```

### Existing Configuration

Your `.env` file already contains:

```bash
POSTHOG_API_KEY=key-goes-here

# Roo Code Cloud / Local Development
CLERK_BASE_URL=https://epic-chamois-85.clerk.accounts.dev
ROO_CODE_API_URL=http://localhost:3000
```

## How to Get API Keys

### Gemini CLI OAuth Setup

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Gemini API
4. Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client IDs"
5. Set the redirect URI to `http://localhost:45289`
6. Copy the Client ID and Client Secret to your `.env` file

### Other API Keys

- **OpenAI**: Get from [OpenAI Platform](https://platform.openai.com/api-keys)
- **Anthropic**: Get from [Anthropic Console](https://console.anthropic.com/)
- **Gemini**: Get from [Google AI Studio](https://makersuite.google.com/app/apikey)

## Security Notes

⚠️ **Important Security Guidelines:**

1. **Never commit your `.env` file** to version control
2. **Keep your API keys secure** and don't share them
3. **Use different keys** for development and production
4. **Rotate your keys regularly** for security

## Troubleshooting

### Environment Variables Not Loading

If your environment variables aren't being loaded:

1. Make sure the `.env` file is in the root directory
2. Restart your development server
3. Check that the variable names match exactly (case-sensitive)

### Gemini CLI Issues

If you're having issues with Gemini CLI:

1. Verify your OAuth credentials are correct
2. Make sure your Google Cloud project has the Gemini API enabled
3. Check that the redirect URI matches exactly

## Scripts

We provide a setup script to help you get started:

```bash
# Run the setup script
./scripts/setup-env.sh
```

This script will:
- Create a `.env` file from the example
- Provide guidance on next steps
- Ensure proper security practices 