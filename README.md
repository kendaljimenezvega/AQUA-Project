# AQUA MVP

An AI-powered call quality analysis web application built for hackathon demonstration. AQUA provides explainable, contract-first customer call-quality experience analysis that enables call-center roles to scale Quality Assurance with transparency and trust.

## 🎯 Project Overview

AQUA MVP is a Single Page Application (SPA) that analyzes call center interactions using AI-powered insights. The application processes audio recordings to provide:

- **Automated Transcripts**: Raw and diarized transcriptions
- **AI Scoring**: Rule-based quality scores with explainability
- **Sentiment Analysis**: Time-stamped sentiment markers (0-5 scale)
- **Anomaly Detection**: Flags for deviations in call behavior
- **Role-Based Views**: Tailored interfaces for QC, Supervisors, Agents, Viewers, and Tenant Admins

**Hackathon Context**: This MVP demonstrates end-to-end functionality with mocked backend data, positioning the solution for production-ready deployment post-hackathon.

## ✨ Key Features

### Core Functionality

- **📊 Dashboard**: Overview of call analysis and performance metrics with role-specific insights
- **📞 Call Management**: Comprehensive call library with filtering, sorting, and state preservation
- **📤 Audio Upload**: Batch upload of MP3 audio files with progress tracking
- **📝 Call Details**: Detailed views with transcriptions, scorecards, sentiment analysis, and anomaly detection
- **💬 QC Feedback**: Manual summary creation with coaching pointers for agents
- **🏢 Management**: Manage companies, projects, teams, agents, and users
- **📈 Analytics**: Statistics and gamification panels for performance tracking
- **🚩 Flags System**: Visualize and filter calls by flags and anomalies

### Role-Based Access

- **Quality Control (QC)**: Full access to review, score, and provide feedback
- **Supervisor**: Team performance visibility and drill-down capabilities
- **Customer Support Agent**: Transparent feedback on performance with coaching opportunities
- **Viewer**: Read-only access to high-level metrics
- **Tenant Admin**: Company and project management

## 🛠 Technology Stack

- **React 19** with TypeScript
- **Vite** for fast development and optimized builds
- **Zustand** for state management
- **Tailwind CSS** + **shadcn/ui** for styling and components
- **Axios** for API communication
- **React Router** for navigation
- **Vitest** for unit testing
- **Playwright** for end-to-end testing

## 📋 Prerequisites

- **Node.js** >= 20.0.0
- **npm** >= 10.0.0
- **Docker Desktop** installed and running
- **Docker Compose** v2.0+

## 🚀 Quick Start

### Option 1: Docker Compose (Recommended)

Run the entire application stack with a single command:

```bash
# Build and start all services
docker-compose up --build
```

**⏱️ First-time setup**: The first run may take 5-15 minutes to download Docker images and build containers. Subsequent runs are much faster.

**⚠️ Prerequisites Check**:

- Docker Desktop (Windows/macOS) or Docker Engine (Linux) must be installed and running
- Ports 3001, 3002, 5173, and 8081 must be available
- Internet connection required for initial image downloads

This will start:

- **Frontend** on http://localhost:5173
- **BFF** (Backend-for-Frontend) on http://localhost:3002
- **JSON Server Mock API** on http://localhost:3001
- **.NET Mock API** on http://localhost:8081 (uses external image: `kevinricar24/api-core-ai:latest`)

The application will be available at `http://localhost:5173` once all services are healthy (watch for health check messages in the logs).

**Useful Commands:**

```bash
# Stop all services
docker-compose down

# Run in detached mode (background)
docker-compose up -d

# View logs
docker-compose logs -f

# View logs for specific service
docker-compose logs -f aqua-bff

# Verify setup (check prerequisites and service health)
./scripts/verify-setup.sh
```

### Option 2: Local Development

For development without Docker:

```bash
# Terminal 1: Start BFF
cd aqua-bff && npm install && npm run dev

# Terminal 2: Start JSON Server (if using)
cd json-server && npm install && npm run dev

# Terminal 3: Start Frontend
npm install
npm run dev
```

## 🌐 Browser Compatibility

The application is designed for modern browsers that support ES2020 features.

### Supported Browsers

| Browser | Minimum Version | Release Date  |
| ------- | --------------- | ------------- |
| Chrome  | 80+             | February 2020 |
| Firefox | 74+             | March 2020    |
| Safari  | 13.1+           | March 2020    |
| Edge    | 80+             | February 2020 |
| Opera   | 67+             | March 2020    |

### Required Features

- **localStorage** and **sessionStorage** APIs
- **fetch** API for network requests
- **ES2020** JavaScript features (optional chaining, nullish coalescing, BigInt)
- **HTML5** support

### Unsupported Browsers

- Internet Explorer 11 and earlier
- Older versions of the browsers listed above

If you're using an unsupported browser, you'll see a compatibility warning when the application loads.

## ⚙️ Configuration

### Environment Variables

**Note**: All environment variables are **optional** and have sensible defaults. You can run the application without any `.env` files.

The frontend application uses the following environment variables (optional):

| Variable                   | Description                                        | Default                 | Required |
| -------------------------- | -------------------------------------------------- | ----------------------- | -------- |
| `VITE_API_BASE_URL`        | Base URL for the BFF service                       | `http://localhost:3002` | No       |
| `VITE_API_PROVIDER`        | API provider selection (`json-server` or `dotnet`) | `json-server`           | No       |
| `VITE_API_JSON_SERVER_URL` | Direct JSON Server URL (bypasses BFF)              | `http://localhost:3001` | No       |
| `VITE_API_DOTNET_URL`      | Direct .NET API URL (bypasses BFF)                 | `http://localhost:8081` | No       |

**Note:** All variables are optional. The application will use sensible defaults if not provided.

### API Configuration

The application supports two mock API providers:

- **JSON Server** (default): Runs on port 3001
- **.NET API**: Runs on port 8081

The BFF (Backend-for-Frontend) service routes requests to the appropriate mock API based on the `VITE_API_PROVIDER` environment variable:

```env
VITE_API_PROVIDER=json-server  # or 'dotnet'
```

## 📁 Project Structure

```
src/
├── api/              # API client and endpoint functions
├── components/        # Reusable UI components
│   ├── ui/          # shadcn/ui components
│   ├── layout/      # Layout components (Sidebar, Header, etc.)
│   └── common/      # Common reusable components
├── features/         # Feature-based modules
│   ├── calls/       # Call management and details
│   ├── dashboard/   # Dashboard and overview
│   ├── upload/      # Audio upload functionality
│   ├── analytics/   # Statistics and gamification
│   ├── management/  # Company, project, team management
│   └── auth/        # Authentication and role selection
├── store/           # Zustand state management
├── hooks/           # Custom React hooks
├── types/           # TypeScript type definitions
├── constants/       # Application constants
└── lib/             # Utilities and helpers
```

## 📜 Available Scripts

### Development

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

### Code Quality

- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking
- `npm run audit` - Run dependency security audit (moderate+ severity)
- `npm run check` - Run all checks (type-check, lint, audit) - **recommended before committing**

### Testing

- `npm test` - Run unit tests with Vitest
- `npm run test:ui` - Run tests in UI mode
- `npm run test:coverage` - Run tests with coverage report
- `npm run test:e2e` - Run end-to-end tests with Playwright
- `npm run test:e2e:ui` - Run E2E tests in UI mode
- `npm run test:e2e:headed` - Run E2E tests in headed mode (visible browser)

### Branch Management

- `npm run branch:status` - Check branch tracking status
- `npm run branch:update` - Update branch tracking
- `npm run branch:conflicts` - Check for merge conflicts
- `npm run branch:sync` - Sync branch with remote

## 📚 Documentation

### User Guides

- [User Guides Index](docs/USER_GUIDES_INDEX.md) - Overview of all user guides
- [Quality Control Guide](docs/USER_GUIDE_QUALITY_CONTROL.md) - QC role features and workflows
- [Supervisor Guide](docs/USER_GUIDE_SUPERVISOR.md) - Supervisor role features
- [Customer Support Agent Guide](docs/USER_GUIDE_CUSTOMER_SUPPORT_AGENT.md) - Agent role features
- [Viewer Guide](docs/USER_GUIDE_VIEWER.md) - Viewer role features
- [Tenant Admin Guide](docs/USER_GUIDE_TENANT_ADMIN.md) - Admin role features

### Developer Documentation

- [Architecture](docs/ARCHITECTURE.md) - System architecture and design decisions
- [Developer Guide](docs/DEVELOPER_GUIDE.md) - Development guidelines and best practices
- [API Integration](docs/API_INTEGRATION.md) - API integration details
- [Deployment](docs/DEPLOYMENT.md) - Deployment instructions
- [Performance](docs/PERFORMANCE.md) - Performance considerations

### Testing & Troubleshooting

- [Manual Testing Guide](MANUAL_TESTING_GUIDE.md) - Step-by-step manual testing procedures
- [Troubleshooting API Errors](TROUBLESHOOTING_API_ERRORS.md) - Common API issues and solutions
- [Priority 1 Audit Report](PRIORITY_1_AUDIT_REPORT.md) - Critical gaps and fixes

### Product Documentation

- [PRD - Product Requirements Document](PRD-Docs/Documents/PRD.%20AQUA%20MVP.%20Hackathon%20Outcome.md) - **Single source of truth** for requirements
- [API Contract](PRD-Docs/Documents/API%20and%20Endpoints.%20AQUA%20MVP.md) - Frozen API contract specification
- [Architecture Design](PRD-Docs/Documents/Product%20Architecture%20Design.%20AQUA%20MVP.md) - Product architecture
- [Backlog](PRD-Docs/Documents/Backlog.%20AQUA%20MVP.%20Current%20vs%20wanted%20state.md) - Current vs wanted state

## 🔧 Development

### Adding a New Feature

1. Create a new directory in `src/features/`
2. Add components, hooks, and types within the feature directory
3. Create API functions in `src/api/`
4. Add routes in `src/App.tsx`
5. Update navigation in `src/components/layout/Sidebar.tsx`
6. Add tests in `tests/` directory

### Architecture Principles

- **Feature-based architecture**: Each feature is self-contained with its own components, hooks, and types
- **Contract-first API**: All endpoints follow the frozen API contract
- **Type safety**: Strict TypeScript types throughout
- **Component reusability**: Shared components in `src/components/common/`
- **State management**: Zustand for global state, local state for component-specific data

## 🐛 Troubleshooting

### Common Issues

#### API Connection Errors

If you see `ERR_EMPTY_RESPONSE` or connection errors:

1. Verify all services are running: `docker-compose ps`
2. Check BFF logs: `docker-compose logs aqua-bff`
3. Verify ports are not in use
4. See [Troubleshooting API Errors](TROUBLESHOOTING_API_ERRORS.md) for detailed solutions

#### Build Errors

- Ensure Node.js version >= 20: `node --version`
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Check TypeScript errors: `npm run type-check`

#### Test Failures

- Ensure services are running before E2E tests
- Check test environment variables
- Review test logs for specific failures

## 🔒 Security & Privacy

- **PII Handling**: The application follows privacy guidelines for handling personally identifiable information
- **No Real Data**: All data in the hackathon MVP is mocked
- **Security Baseline**: Basic security measures implemented per requirements

## 📊 API Endpoints

The application uses the following API endpoints (see [API Contract](PRD-Docs/Documents/API%20and%20Endpoints.%20AQUA%20MVP.md) for full specification):

- `GET /api/v1/calls` - Get calls with filters (page, page_size, date_from, date_to, etc.)
- `GET /api/v1/callsummary` - Get call summaries
- `POST /api/v1/ingestaudio` - Upload audio files
- `GET /api/v1/companies` - Get companies
- `GET /api/v1/projects` - Get projects
- `GET /api/v1/teams` - Get teams
- And more...

**Important**: All endpoints follow the frozen API contract. No breaking changes are allowed.

## 🧪 Testing

### Manual Testing

See [Manual Testing Guide](MANUAL_TESTING_GUIDE.md) for comprehensive testing procedures.

### Automated Testing

- **Unit Tests**: Vitest with React Testing Library
- **E2E Tests**: Playwright for end-to-end scenarios
- **Type Checking**: TypeScript compiler
- **Linting**: ESLint

Run all tests before committing:

```bash
npm run check && npm test && npm run test:e2e
```

## 📝 Git Workflow

### Commit Messages

Use Conventional Commits format: `<type>(<scope>): <subject>`

- Include User Story number in scope: `feat(US2):`, `feat(US3):`
- Provide detailed body with acceptance criteria status

### Branch Strategy

- **Feature branches**: `feature/USX-<description>` for user stories
- **Bugfix branches**: `bugfix/<description>`
- Direct commits to main OK for small fixes

## 🎯 Hackathon Deliverables

This MVP demonstrates:

- ✅ End-to-end functionality with mocked backend
- ✅ Role-based access and views
- ✅ Core user stories (US1-US10 Priority 1)
- ✅ Contract-compliant API integration
- ✅ Error handling and accessibility basics
- ✅ Performance benchmarks

## 📄 License

Built for hackathon purposes.

---

**Note**: The PRD (Product Requirements Document) is the single source of truth. All implementation must align with the PRD and frozen API contract.
