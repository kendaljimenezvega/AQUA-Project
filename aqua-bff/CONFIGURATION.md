# BFF Configuration Guide

This document describes all configuration options for the AQUA BFF layer.

## Environment Variables

The BFF uses environment variables for configuration. All variables are validated using Zod schemas on startup.

### Required Variables

None - all variables have defaults.

### Optional Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3002` | Port on which the BFF server listens |
| `NODE_ENV` | `development` | Environment mode: `development`, `production`, or `test` |
| `LOG_LEVEL` | `info` | Logging level: `fatal`, `error`, `warn`, `info`, `debug`, `trace` |
| `JSON_SERVER_URL` | `http://localhost:3000` | Base URL for JSON Server API |
| `MOCK_API_URL` | `http://localhost:8081` | Base URL for .NET Mock API |
| `API_TIMEOUT` | `10000` | HTTP request timeout in milliseconds |

## Configuration Loading

Configuration is loaded from environment variables using Zod validation:

```typescript
import { loadConfig, getConfig } from './config';

// Load and validate config (throws on invalid values)
loadConfig();

// Get config (loads if not already loaded)
const config = getConfig();
```

## Port Assignments

| Service | Default Port | Environment Variable |
|---------|-------------|---------------------|
| BFF | 3002 | `PORT` |
| JSON Server | 3000 | `JSON_SERVER_URL` |
| .NET Mock API | 8081 | `MOCK_API_URL` |

## Logging Configuration

### Log Levels

- `fatal`: Only fatal errors
- `error`: Errors and fatal
- `warn`: Warnings, errors, and fatal
- `info`: Info, warnings, errors, and fatal (default)
- `debug`: Debug info and above
- `trace`: All logs

### Log Format

Logs are output in JSON format (structured logging) for easy parsing and aggregation.

### Pretty Printing (Development)

In development, use `pino-pretty` for readable logs:

```bash
npm start | npx pino-pretty
```

Or set up as a script in `package.json`:

```json
{
  "scripts": {
    "dev:pretty": "LOG_LEVEL=debug tsx watch src/index.ts | pino-pretty"
  }
}
```

## Timeout Configuration

The `API_TIMEOUT` setting controls how long the BFF waits for responses from downstream APIs before timing out.

- Default: 10 seconds (10000ms)
- Recommended: 5-15 seconds depending on network conditions
- Too short: May cause premature timeouts
- Too long: May cause slow responses

## Environment-Specific Configuration

### Development

```bash
NODE_ENV=development
LOG_LEVEL=debug
PORT=3002
```

### Production

```bash
NODE_ENV=production
LOG_LEVEL=info
PORT=3002
```

### Test

```bash
NODE_ENV=test
LOG_LEVEL=error
PORT=3003
```

## Configuration Validation

All environment variables are validated on startup. Invalid values will cause the server to fail with a descriptive error:

```
Invalid environment configuration:
PORT: Expected number, received string
JSON_SERVER_URL: Invalid URL
```

## Docker Configuration

When running in Docker, pass environment variables:

```dockerfile
ENV PORT=3002
ENV NODE_ENV=production
ENV LOG_LEVEL=info
ENV JSON_SERVER_URL=http://json-server:3000
ENV MOCK_API_URL=http://mock-api:8081
```

Or use docker-compose:

```yaml
services:
  bff:
    environment:
      - PORT=3002
      - NODE_ENV=production
      - LOG_LEVEL=info
      - JSON_SERVER_URL=http://json-server:3000
      - MOCK_API_URL=http://mock-api:8081
```

## Configuration Files

### .env File

Create a `.env` file in the `aqua-bff` directory:

```bash
cp .env.example .env
# Edit .env with your values
```

The BFF does not automatically load `.env` files. Use a package like `dotenv` if needed:

```bash
npm install dotenv
```

Then in `src/index.ts`:

```typescript
import 'dotenv/config';
```

## Troubleshooting

### Configuration Not Loading

1. Check that environment variables are set:
   ```bash
   echo $PORT
   ```

2. Verify variable names match exactly (case-sensitive)

3. Check for typos in variable names

### Invalid Configuration

1. Check the error message for specific validation failures

2. Verify variable types:
   - `PORT`: Must be a number
   - `NODE_ENV`: Must be one of: `development`, `production`, `test`
   - `LOG_LEVEL`: Must be one of: `fatal`, `error`, `warn`, `info`, `debug`, `trace`
   - URLs: Must be valid URLs

### Port Conflicts

If the default port is in use:

1. Change the `PORT` environment variable
2. Or kill the process using the port:
   ```bash
   lsof -i :3002
   kill -9 <PID>
   ```

## Best Practices

1. **Never commit `.env` files** - Use `.env.example` as a template
2. **Use environment-specific values** - Different values for dev/staging/prod
3. **Validate early** - Configuration is validated on startup
4. **Use defaults wisely** - Defaults should work for local development
5. **Document changes** - Update this file when adding new configuration options




