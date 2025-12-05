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

- Node.js 18+ and npm
- Docker (for running mock APIs)

## Setup

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env
# Edit .env and fill in your values (see .env.example for required variables)
```

**Note:** The `.env` file is gitignored and should never be committed. Always use `.env.example` as a template.

3. Start the JSON Server mock API:
```bash
cd json-server
npm install -g json-server
json-server --watch db.json
```

4. (Optional) Start the .NET mock API:
```bash
docker run -d -p 8080:8080 kevinricar24/api-core-ai:latest
```

5. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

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

## API Configuration

The application supports two mock API providers:

- **JSON Server** (default): Runs on port 3000
- **.NET API**: Runs on port 8080

Configure the provider in `.env`:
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

