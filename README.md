# AQUA MVP

A modern React application for analyzing and managing call center interactions, built for a hackathon project.

## Features

- **Dashboard**: Overview of call analysis and performance metrics
- **Call Management**: View detailed call information including transcriptions, scorecards, and sentiment analysis
- **Audio Upload**: Upload MP3 audio files for processing and analysis
- **Management**: Manage companies, projects, teams, agents, and users
- **Real-time Analysis**: View sentiment analysis, scorecards, and anomaly detection

## Technology Stack

- **React 18+** with TypeScript
- **Vite** for fast development and optimized builds
- **Zustand** for state management
- **Tailwind CSS** + **shadcn/ui** for styling
- **Axios** for API communication
- **React Router** for navigation

## Prerequisites

- Docker Desktop installed and running
- Docker Compose v2.0+

## Browser Compatibility

The application is designed for modern browsers that support ES2020 features. The following browsers are supported:

### Supported Browsers

| Browser | Minimum Version | Release Date |
|---------|----------------|--------------|
| Chrome | 80+ | February 2020 |
| Firefox | 74+ | March 2020 |
| Safari | 13.1+ | March 2020 |
| Edge | 80+ | February 2020 |
| Opera | 67+ | March 2020 |

### Required Features

The application requires the following browser features:
- **localStorage** and **sessionStorage** APIs
- **fetch** API for network requests
- **ES2020** JavaScript features (optional chaining, nullish coalescing, BigInt)
- **HTML5** support

### Unsupported Browsers

- Internet Explorer 11 and earlier
- Older versions of the browsers listed above

If you're using an unsupported browser, you'll see a compatibility warning when the application loads. Please update to a modern browser for the best experience.

### Testing

Cross-browser testing is performed using Playwright. See [docs/BROWSER_TESTING.md](docs/BROWSER_TESTING.md) for detailed testing procedures and troubleshooting.

## Setup

### Quick Start

Run the entire application with a single command:

```bash
# Build and start all services
docker-compose up --build
```

This will start:
- **Frontend** on http://localhost:5173
- **BFF** (Backend-for-Frontend) on http://localhost:3002
- **JSON Server Mock API** on http://localhost:3001
- **.NET Mock API** on http://localhost:8081

The application will be available at `http://localhost:5173` once all services are healthy.

**Stopping Services:**
```bash
docker-compose down
```

**Note:** For development, you can run services in detached mode:
```bash
docker-compose up -d
```

View logs:
```bash
docker-compose logs -f
```

## Project Structure

```
src/
├── api/              # API client and endpoint functions
├── components/        # Reusable UI components
│   ├── ui/          # shadcn/ui components
│   ├── layout/      # Layout components
│   └── common/      # Common reusable components
├── features/         # Feature-based modules
│   ├── calls/       # Call management
│   ├── dashboard/   # Dashboard
│   ├── upload/      # Audio upload
│   └── ...          # Other features
├── store/           # Zustand state management
├── hooks/           # Custom React hooks
├── types/           # TypeScript type definitions
├── constants/       # Application constants
└── lib/             # Utilities and helpers
```

## Environment Variables

The frontend application uses the following environment variables. Copy `.env.example` to `.env` and configure as needed:

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `VITE_API_BASE_URL` | Base URL for the BFF service | `http://localhost:3002` | No |
| `VITE_API_PROVIDER` | API provider selection (`json-server` or `dotnet`) | `json-server` | No |
| `VITE_API_JSON_SERVER_URL` | Direct JSON Server URL (bypasses BFF) | `http://localhost:3001` | No |
| `VITE_API_DOTNET_URL` | Direct .NET API URL (bypasses BFF) | `http://localhost:8081` | No |

**Note:** All variables are optional. The application will use sensible defaults if not provided.

See [`.env.example`](.env.example) for a template configuration file.

## API Configuration

The application supports two mock API providers:

- **JSON Server** (default): Runs on port 3001
- **.NET API**: Runs on port 8081

The BFF (Backend-for-Frontend) service routes requests to the appropriate mock API based on the `VITE_API_PROVIDER` environment variable. Configure the provider in `.env`:

```
VITE_API_PROVIDER=json-server  # or 'dotnet'
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking
- `npm run audit` - Run dependency security audit (moderate+ severity)
- `npm run check` - Run all checks (type-check, lint, audit) - recommended before committing
- `npm test` - Run unit tests with Vitest
- `npm run test:ui` - Run tests in UI mode
- `npm run test:coverage` - Run tests with coverage report
- `npm run test:e2e` - Run end-to-end tests with Playwright
- `npm run test:e2e:ui` - Run E2E tests in UI mode
- `npm run test:e2e:headed` - Run E2E tests in headed mode (visible browser)

## Features Overview

### Dashboard
- View call statistics (total calls, flagged calls, average score)
- Browse recent call summaries
- Quick access to call details

### Calls
- List all calls with filtering options
- View detailed call information
- See transcriptions with diarization
- Review scorecards and sentiment analysis
- Identify anomalies and issues

### Upload
- Upload multiple MP3 audio files
- Track upload progress
- View upload results and transaction IDs

### Management
- Manage companies, projects, teams
- View agents and their assignments
- Manage users and roles

## API Endpoints

The application uses the following API endpoints (see Postman collection for details):

- `GET /Calls` - Get calls with filters
- `GET /CallSummary` - Get call summaries
- `POST /IngestAudio` - Upload audio files
- `GET /Companies`, `GET /Projects`, `GET /Teams` - Management endpoints
- And more...

## Development

The project follows a feature-based architecture where each feature is self-contained with its own components, hooks, and types. This makes the codebase maintainable and scalable.

### Adding a New Feature

1. Create a new directory in `src/features/`
2. Add components, hooks, and types
3. Create API functions in `src/api/`
4. Add routes in `src/App.tsx`
5. Update navigation in `src/components/layout/Sidebar.tsx`

## License

Built for hackathon purposes.

