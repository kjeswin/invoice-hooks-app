# Docker Local Deployment Guide

## Prerequisites

- Docker Desktop installed ([download here](https://www.docker.com/products/docker-desktop))
- Docker running on your machine

## Quick Start (30 seconds)

docker-compose up --build
From the repository root:

```powershell
# Build and start all services
docker-compose up --build

# The app will be available at:
# - Backend API: http://localhost:4000
# - Frontend (static): http://localhost:8080 (nginx)
#   or the API also serves the SPA at http://localhost:4000 when used as a single container
```

The container includes:
- ✅ React frontend (built into `/public` served by API)
- ✅ Express backend on port 4000
- ✅ In-memory database with seed data
- ✅ Plugin system ready

## Development with Hot Reload

To develop locally with file watching and hot reload:

```powershell
# Terminal 1: Start server with nodemon
cd server
npm install
npm run dev

# Terminal 2: Start client with Vite
cd client
npm install
npm run dev
```

Then open http://localhost:5173 (Vite default) for the frontend.

## Docker Commands

```powershell
# Build image
docker build -t invoice-hooks:latest .

# Run container
docker run -p 4000:4000 invoice-hooks:latest

# Run with docker-compose (starts `app` + `frontend` services)
docker-compose up

# Stop running container
docker-compose down

# View logs
docker-compose logs -f

# Rebuild after code changes
docker-compose up --build
```

## Environment Variables

Edit `docker-compose.yml` to configure:

```yaml
environment:
  PORT: 4000
  CORS_ORIGINS: "http://localhost:3000"
  DB_CLIENT: memory        # or: sqlite, pg, mysql2, mongo
  ENABLE_SEED: "true"
  # MONGO_URI: mongodb://mongo:27017/invoices
  # DB_CONNECTION_STRING: postgresql://user:pass@postgres:5432/invoices
```

## Using a Real Database

### PostgreSQL

Uncomment in `docker-compose.yml`:

```yaml
postgres:
  image: postgres:15-alpine
  environment:
    POSTGRES_USER: admin
    POSTGRES_PASSWORD: password
    POSTGRES_DB: invoices
  ports:
    - "5432:5432"

volumes:
  postgres_data:
```

Then update the `app` service environment:

```yaml
DB_CLIENT: pg
DB_CONNECTION_STRING: postgresql://admin:password@postgres:5432/invoices
```

Run:

```powershell
docker-compose up --build
```

### MongoDB

Uncomment the `mongo` service and update `app` environment:

```yaml
DB_CLIENT: mongo
MONGO_URI: mongodb://admin:password@mongo:27017/invoices?authSource=admin
```

## Verifying the Deployment

After `docker-compose up`, check:

```powershell
# Test API health
curl http://localhost:4000/api/invoices

# View logs
docker-compose logs app

# Access container shell
docker-compose exec app sh
```

## Troubleshooting

### Container won't start
```powershell
docker-compose logs app
```
Check logs for errors; usually permission or port conflicts.

### Port 4000 already in use
Change in `docker-compose.yml`:
```yaml
ports:
  - "8080:4000"  # localhost:8080 → container:4000
```

### Need to rebuild from scratch
```powershell
docker-compose down
docker system prune -a
docker-compose up --build
```

## Next: Push to Cloud

Once working locally, push to:
- **Azure**: `az containerapp up --source .`
- **AWS**: `aws ecr get-login-password | docker login --username AWS --password-stdin <account>.dkr.ecr.<region>.amazonaws.com`
- **Google Cloud**: `gcloud run deploy invoice-hooks --source .`

See `docs/PRODUCTION-CHECKLIST.md` for cloud setup instructions.
