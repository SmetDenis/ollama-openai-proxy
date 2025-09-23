# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an OpenAI to Ollama API adapter that translates Ollama API requests to OpenAI-compatible API calls. It supports multiple providers (OpenAI, Gemini) and implements key Ollama endpoints like `/api/tags`, `/api/show`, and `/api/chat`.

## Development Commands

```bash
# Install dependencies
npm install

# Start production server
npm start

# Start development server with NODE_ENV=development
npm run dev

# Format code with prettier
npm run fix-lint
```

## Configuration

### Provider Configuration

- Main config file: `config/providers.json` (copy from `config/providers.json.default`)
- Supports multiple providers with individual settings (baseURL, apiKey, models, etc.)
- Environment variable: `PROVIDERS_FILE_PATH` to override config file location

### Environment Variables

- `OLLAMA_PORT`: Server port (default: 11435)
- `NODE_ENV`: Environment mode
- `ENDPOINT_PREFIX`: Optional prefix for all endpoints

## Architecture

### Core Structure

- **Entry point**: `src/main.js` - Sets up Express server
- **App router**: `src/app.js` - Main router with endpoint registration
- **Initialization**: `src/api/init.js` - Provider initialization and model fetching
- **Provider management**: `src/api/providers.js` - Loads and manages provider configurations

### Key Directories

- `src/endpoints/v1/` - API endpoint implementations (models, chat completions)
- `src/api/providers/` - Provider-specific implementations (openai.js, gemini.js)
- `src/middleware/` - Express middleware (currently minimal)
- `config/` - Configuration files

### Provider System

The application uses a provider abstraction where:

1. Providers are loaded from `config/providers.json`
2. Each provider has a type (openai, gemini), baseURL, apiKey, and models
3. Models can be hardcoded or auto-fetched via `autoFetchModels: true`
4. Provider info is mapped to unique keys combining provider name and model

### Endpoints

- `GET /` - Root status message
- `GET /api/tags` - List available models (Ollama compatibility)
- `POST /api/show` - Show model details (Ollama compatibility)
- `POST /api/chat` - Chat completions (Ollama compatibility)

## Module System

Uses ES modules (`"type": "module"` in package.json) with custom import mapping (`#root/*` resolves to project root).

## Testing and Quality Assurance

**The user will handle all testing and quality assurance tasks**, including:

- Running the linter (`npm run fix-lint`)
- Testing the project functionality
- Verifying that changes work as expected
- Running any additional quality checks
