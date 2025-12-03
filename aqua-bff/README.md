# AQUA BFF (Backend for Frontend)

Backend-for-Frontend service for AQUA MVP Hackathon project.

## Tech Stack

- **Node.js** 20 LTS
- **Express** 4.x
- **TypeScript** 5.x (strict mode)
- **Pino** for structured logging
- **Zod** for validation
- **Axios** for HTTP client

## Setup

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Create environment file:**

   ```bash
   cp .env.example .env
   ```

3. **Configure environment variables:**
   Edit `.env` file with your settings:
   ```env
   PORT=3002
   NODE_ENV=development
   LOG_LEVEL=debug
   MOCK_API_URL=http://localhost:8081
   JSON_SERVER_URL=http://localhost:3001
   API_TIMEOUT=10000
   ```

## Development

Run the development server with hot reload:

```bash
npm run dev
```

The server will start on `http://localhost:3002` (or the port specified in `.env`).

## Build

Build for production:

```bash
npm run build
```

The compiled JavaScript will be in the `dist/` directory.

## Production

Start the production server:

```bash
npm start
```

## Testing

### Automated Tests

Run tests:

```bash
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

Run tests with coverage:

```bash
npm run test:coverage
```

See [TESTING.md](./TESTING.md) for detailed testing documentation.

### Standalone Testing

Test the BFF independently without the frontend:

```bash
# Using the test script (recommended)
./test-standalone.sh

# Or manually
npm run build
npm start
```

See [BFF_TESTING_GUIDE.md](./BFF_TESTING_GUIDE.md) for comprehensive testing instructions.

### Manual Testing

1. Start JSON Server and .NET Mock API
2. Start the BFF: `npm start`
3. Test endpoints using curl or Postman
4. Check [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for all available endpoints

## Endpoints

### Health Check

- **GET** `/health`
  - Returns: `{ status: 'ok', timestamp: ISO date, version: '1.0.0' }`

## Project Structure

```
aqua-bff/
├── src/
│   ├── index.ts              # Entry point
│   ├── app.ts                # Express app setup
│   ├── config/
│   │   └── index.ts          # Configuration loader
│   ├── routes/
│   │   └── health.routes.ts  # Health endpoints
│   ├── middleware/
│   │   └── logging.middleware.ts
│   ├── utils/
│   │   └── logger.ts         # Pino logger
│   └── types/
│       └── index.ts          # Shared types
├── package.json
├── tsconfig.json
├── .env.example
├── .gitignore
└── README.md
```

## Environment Variables

| Variable          | Description                                       | Default                 |
| ----------------- | ------------------------------------------------- | ----------------------- |
| `PORT`            | Server port                                       | `3002`                  |
| `NODE_ENV`        | Environment (development/production/test)         | `development`           |
| `LOG_LEVEL`       | Logging level (fatal/error/warn/info/debug/trace) | `info`                  |
| `MOCK_API_URL`    | .NET Mock API base URL                            | `http://localhost:8081` |
| `JSON_SERVER_URL` | JSON Server base URL                              | `http://localhost:3001` |
| `API_TIMEOUT`     | HTTP request timeout in milliseconds              | `10000`                 |

## Architecture

The BFF sits between the frontend and the mock APIs:

```
Frontend (port 5173) → BFF (port 3002) → Mock APIs
                                    ├── JSON Server (port 3001)
                                    └── .NET API (port 8081)
```

**Port Allocation:**

- **Frontend (Vite)**: `5173`
- **BFF**: `3002` (configurable via `PORT`)
- **JSON Server**: `3001`
- **.NET Mock API**: `8081`

The BFF can proxy requests to either mock API provider based on the endpoint being called.

## Notes

- All environment variables are validated using Zod
- CORS is enabled for all origins (hackathon mode)
- Structured logging with Pino (pretty printed in development)
- Graceful shutdown on SIGTERM/SIGINT
- **Port 3002** is used to avoid conflicts with JSON Server (port 3001) and .NET API (port 8081)
