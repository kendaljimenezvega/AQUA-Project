# Deployment Guide

This guide provides instructions for deploying the AQUA MVP application to various environments.

## Table of Contents

- [Overview](#overview)
- [Prerequisites](#prerequisites)
- [Build Process](#build-process)
- [Azure Static Web Apps](#azure-static-web-apps)
- [Docker Deployment](#docker-deployment)
- [Environment Configuration](#environment-configuration)
- [Production Checklist](#production-checklist)
- [Troubleshooting](#troubleshooting)

## Overview

The AQUA MVP is a Single Page Application (SPA) built with React and Vite. It can be deployed to:

- **Azure Static Web Apps** (recommended for production)
- **Docker** (for containerized deployments)
- **Traditional Web Servers** (Nginx, Apache, etc.)

## Prerequisites

Before deploying, ensure you have:

- **Node.js** >= 20.0.0
- **npm** >= 10.0.0
- **Docker** (for containerized deployment)
- **Azure CLI** (for Azure deployment)
- **Git** (for version control)

## Build Process

### Production Build

Create an optimized production build:

```bash
# Install dependencies
npm install

# Build for production
npm run build
```

The build output will be in the `dist/` directory.

### Build Configuration

The build is configured in `vite.config.ts`:

- **Target**: ES2020
- **Minification**: esbuild
- **Source Maps**: Disabled (can be enabled for debugging)
- **Output**: `dist/` directory

### Build Optimization

The build process:

1. **Type Checking**: TypeScript compilation
2. **Bundling**: Code bundling and tree-shaking
3. **Minification**: JavaScript and CSS minification
4. **Asset Optimization**: Image and asset optimization
5. **Code Splitting**: Automatic code splitting for routes

### Preview Production Build

Test the production build locally:

```bash
npm run preview
```

This serves the `dist/` directory on `http://localhost:4173`.

## Azure Static Web Apps

### Overview

Azure Static Web Apps is the recommended deployment target for production. It provides:

- Global CDN distribution
- Automatic HTTPS
- Custom domains
- CI/CD integration
- Serverless API support

### Prerequisites

1. **Azure Account**: Sign up at [azure.com](https://azure.com)
2. **Azure CLI**: Install from [docs.microsoft.com](https://docs.microsoft.com/cli/azure/install-azure-cli)
3. **GitHub Account**: For CI/CD integration

### Deployment Steps

#### 1. Create Azure Static Web App

```bash
# Login to Azure
az login

# Create resource group
az group create --name aqua-rg --location eastus

# Create static web app
az staticwebapp create \
  --name aqua-mvp \
  --resource-group aqua-rg \
  --location eastus \
  --sku Free \
  --source https://github.com/your-org/aqua \
  --branch main \
  --app-location "/" \
  --api-location "" \
  --output-location "dist"
```

#### 2. Configure Build Settings

Create `staticwebapp.config.json` in the project root:

```json
{
  "navigationFallback": {
    "rewrite": "/index.html",
    "exclude": ["/assets/*", "/*.{js,css,png,jpg,jpeg,gif,svg,ico,woff,woff2}"]
  },
  "routes": [
    {
      "route": "/health",
      "rewrite": "/api/health"
    }
  ],
  "responseOverrides": {
    "404": {
      "rewrite": "/index.html",
      "statusCode": 200
    }
  }
}
```

#### 3. Environment Variables

Configure environment variables in Azure Portal:

1. Go to Azure Portal → Static Web Apps → Configuration
2. Add application settings:
   - `VITE_API_BASE_URL`: Your API base URL
   - `VITE_API_PROVIDER`: `json-server` or `dotnet`
   - `VITE_API_JSON_SERVER_URL`: JSON Server URL (if applicable)
   - `VITE_API_DOTNET_URL`: .NET API URL (if applicable)

#### 4. CI/CD Integration

Azure Static Web Apps automatically builds and deploys on:

- Push to `main` branch (production)
- Pull requests (preview environments)

Build configuration is detected automatically from:
- `package.json` scripts
- `vite.config.ts` settings

### Custom Domain

1. Go to Azure Portal → Static Web Apps → Custom domains
2. Add your domain
3. Follow DNS configuration instructions

## Docker Deployment

### Overview

Docker deployment is useful for:
- Local development
- Containerized environments
- Kubernetes deployments

### Dockerfile

The project includes a `Dockerfile`:

```dockerfile
FROM node:20-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Build Docker Image

```bash
# Build image
docker build -t aqua-mvp:latest .

# Run container
docker run -p 8080:80 aqua-mvp:latest
```

### Docker Compose

For full stack deployment:

```bash
# Start all services
docker-compose up --build

# Start in detached mode
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Production Docker Compose

Create `docker-compose.prod.yml`:

```yaml
version: '3.8'

services:
  frontend:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "80:80"
    environment:
      - VITE_API_BASE_URL=${API_BASE_URL}
    restart: unless-stopped
```

Deploy:

```bash
docker-compose -f docker-compose.prod.yml up -d
```

## Environment Configuration

### Environment Variables

Configure environment variables for production:

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `VITE_API_BASE_URL` | BFF base URL | No | `http://localhost:3002` |
| `VITE_API_PROVIDER` | API provider | No | `json-server` |
| `VITE_API_JSON_SERVER_URL` | JSON Server URL | No | `http://localhost:3001` |
| `VITE_API_DOTNET_URL` | .NET API URL | No | `http://localhost:8081` |

### Build-Time Variables

Vite environment variables are embedded at build time. To change them:

1. Update `.env.production` file
2. Rebuild the application
3. Redeploy

### Runtime Configuration

For runtime configuration, use a configuration endpoint:

```typescript
// src/lib/config.ts
export async function loadConfig() {
  const response = await fetch('/config.json');
  return response.json();
}
```

## Production Checklist

### Pre-Deployment

- [ ] Run all tests: `npm test && npm run test:e2e`
- [ ] Run type check: `npm run type-check`
- [ ] Run linting: `npm run lint`
- [ ] Run security audit: `npm run audit`
- [ ] Build production bundle: `npm run build`
- [ ] Test production build: `npm run preview`
- [ ] Verify environment variables
- [ ] Check API endpoints are accessible
- [ ] Verify CORS configuration
- [ ] Test error handling
- [ ] Verify accessibility (keyboard navigation, screen readers)

### Deployment

- [ ] Deploy to staging environment
- [ ] Test all features in staging
- [ ] Verify API connectivity
- [ ] Test role-based access
- [ ] Verify error states
- [ ] Check performance metrics
- [ ] Test on multiple browsers
- [ ] Verify mobile responsiveness
- [ ] Deploy to production
- [ ] Monitor error logs
- [ ] Verify health endpoint

### Post-Deployment

- [ ] Monitor application performance
- [ ] Check error rates
- [ ] Verify API response times
- [ ] Test user workflows
- [ ] Monitor resource usage
- [ ] Set up alerts
- [ ] Document any issues

## Troubleshooting

### Build Failures

**Issue**: Build fails with TypeScript errors

```bash
# Solution: Fix type errors
npm run type-check

# Or skip type checking in build (not recommended)
# Update vite.config.ts to skip type checking
```

**Issue**: Build fails with linting errors

```bash
# Solution: Fix linting errors
npm run lint -- --fix
```

### Deployment Failures

**Issue**: 404 errors on routes

**Solution**: Configure server to serve `index.html` for all routes:

```nginx
# nginx.conf
location / {
  try_files $uri $uri/ /index.html;
}
```

**Issue**: API calls fail with CORS errors

**Solution**: Configure CORS in API/BFF:

```typescript
// Allow frontend origin
app.use(cors({
  origin: 'https://your-frontend-domain.com'
}));
```

**Issue**: Environment variables not working

**Solution**:
- Ensure variables start with `VITE_`
- Rebuild after changing variables
- Check variable names match exactly

### Performance Issues

**Issue**: Slow initial load

**Solutions**:
- Enable code splitting
- Optimize bundle size
- Use CDN for assets
- Enable compression (gzip/brotli)

**Issue**: Slow API responses

**Solutions**:
- Implement caching
- Use request batching
- Optimize API queries
- Use CDN for static data

### Browser Compatibility

**Issue**: App doesn't work in older browsers

**Solution**: The app targets ES2020. For older browser support:

1. Update `vite.config.ts` target
2. Add polyfills
3. Test in target browsers

## Additional Resources

- [Azure Static Web Apps Documentation](https://docs.microsoft.com/azure/static-web-apps/)
- [Vite Deployment Guide](https://vitejs.dev/guide/static-deploy.html)
- [Docker Documentation](https://docs.docker.com/)
- [Nginx Configuration](https://nginx.org/en/docs/)

## Support

For deployment issues:

1. Check the [Troubleshooting](#troubleshooting) section
2. Review application logs
3. Check API/BFF logs
4. Review browser console for errors
5. Check network requests in DevTools

