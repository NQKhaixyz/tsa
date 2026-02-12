# 09 - INFRASTRUCTURE & DEPLOYMENT

> **Ref**: IDEA.MD Section 5 (Infrastructure)
> **Strategy**: Single VPS with Docker Compose (Phase 1)
> **Cost**: ~150k VND/month VPS + ~300-700k domain
> **SSL**: Let's Encrypt (free)

---

## Section 1: Dockerfiles

### 1.1 Backend Dockerfile

**File**: `backend/Dockerfile`

```dockerfile
# Build stage
FROM maven:3.9-eclipse-temurin-21-alpine AS build
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline -B
COPY src ./src
RUN mvn clean package -DskipTests -B

# Run stage
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

RUN addgroup -S appgroup && adduser -S appuser -G appgroup

COPY --from=build /app/target/*.jar app.jar

RUN chown -R appuser:appgroup /app
USER appuser

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
```

### 1.2 Frontend Dockerfile

**File**: `frontend/Dockerfile`

```dockerfile
# Build stage
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# Run stage
FROM node:20-alpine
WORKDIR /app

RUN addgroup -S appgroup && adduser -S appuser -G appgroup

COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public

RUN chown -R appuser:appgroup /app
USER appuser

EXPOSE 3000
ENV NODE_ENV=production

CMD ["node", "server.js"]
```

**Note**: For the standalone output, add to `next.config.mjs`:
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
};
export default nextConfig;
```

---

## Section 2: Docker Compose

**File**: `docker-compose.yml` (project root)

```yaml
version: '3.8'

services:
  # PostgreSQL Database
  postgres:
    image: postgres:16-alpine
    container_name: tsa-postgres
    restart: unless-stopped
    environment:
      POSTGRES_DB: tsamaster
      POSTGRES_USER: ${DB_USER:-postgres}
      POSTGRES_PASSWORD: ${DB_PASSWORD:-postgres}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5

  # Redis Cache
  redis:
    image: redis:7-alpine
    container_name: tsa-redis
    restart: unless-stopped
    command: redis-server --requirepass ${REDIS_PASSWORD:-redis123}
    volumes:
      - redis_data:/data
    ports:
      - "6379:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "--no-auth-warning", "-a", "${REDIS_PASSWORD:-redis123}", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

  # Spring Boot Backend
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: tsa-backend
    restart: unless-stopped
    environment:
      SPRING_PROFILES_ACTIVE: prod
      DB_HOST: postgres
      DB_PORT: 5432
      DB_NAME: tsamaster
      DB_USER: ${DB_USER:-postgres}
      DB_PASSWORD: ${DB_PASSWORD:-postgres}
      REDIS_HOST: redis
      REDIS_PORT: 6379
      REDIS_PASSWORD: ${REDIS_PASSWORD:-redis123}
      JWT_SECRET: ${JWT_SECRET:-change-this-to-a-very-long-random-secret-key-at-least-256-bits}
      CORS_ORIGINS: ${CORS_ORIGINS:-https://tsamaster.com}
      PAYMENT_WEBHOOK_SECRET: ${PAYMENT_WEBHOOK_SECRET:-webhook-secret}
    ports:
      - "8080:8080"
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy

  # Next.js Frontend
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
      args:
        NEXT_PUBLIC_API_URL: ${NEXT_PUBLIC_API_URL:-https://tsamaster.com/api/v1}
    container_name: tsa-frontend
    restart: unless-stopped
    ports:
      - "3000:3000"
    depends_on:
      - backend

  # MinIO Object Storage (optional, for images/PDFs)
  minio:
    image: minio/minio:latest
    container_name: tsa-minio
    restart: unless-stopped
    command: server /data --console-address ":9001"
    environment:
      MINIO_ROOT_USER: ${MINIO_USER:-minioadmin}
      MINIO_ROOT_PASSWORD: ${MINIO_PASSWORD:-minioadmin123}
    volumes:
      - minio_data:/data
    ports:
      - "9000:9000"
      - "9001:9001"

volumes:
  postgres_data:
  redis_data:
  minio_data:
```

### Environment File

**File**: `.env` (project root, NOT committed to git)

```env
# Database
DB_USER=postgres
DB_PASSWORD=strong_password_here

# Redis
REDIS_PASSWORD=strong_redis_password

# JWT
JWT_SECRET=a-very-long-random-secret-key-that-is-at-least-256-bits-long-for-hmac-sha256

# CORS
CORS_ORIGINS=https://tsamaster.com,https://www.tsamaster.com

# Frontend
NEXT_PUBLIC_API_URL=https://tsamaster.com/api/v1

# Payment
PAYMENT_WEBHOOK_SECRET=webhook-secret-from-casso

# MinIO
MINIO_USER=minioadmin
MINIO_PASSWORD=strong_minio_password
```

---

## Section 3: Nginx Configuration

**File**: `nginx/nginx.conf`

```nginx
upstream backend {
    server backend:8080;
}

upstream frontend {
    server frontend:3000;
}

server {
    listen 80;
    server_name tsamaster.com www.tsamaster.com;

    # Redirect HTTP to HTTPS
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name tsamaster.com www.tsamaster.com;

    # SSL certificates (Let's Encrypt)
    ssl_certificate /etc/letsencrypt/live/tsamaster.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/tsamaster.com/privkey.pem;

    # SSL settings
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml;
    gzip_min_length 256;

    # API requests -> Spring Boot
    location /api/ {
        proxy_pass http://backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # Timeout for long-running requests
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Swagger UI
    location /swagger-ui/ {
        proxy_pass http://backend;
        proxy_set_header Host $host;
    }

    location /v3/api-docs {
        proxy_pass http://backend;
        proxy_set_header Host $host;
    }

    # Webhook endpoint
    location /api/v1/webhooks/ {
        proxy_pass http://backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # Everything else -> Next.js
    location / {
        proxy_pass http://frontend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # WebSocket support (for Next.js HMR in dev)
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }

    # Static files cache
    location /_next/static/ {
        proxy_pass http://frontend;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
}
```

### Add Nginx to Docker Compose

Add this service to `docker-compose.yml`:

```yaml
  nginx:
    image: nginx:1.25-alpine
    container_name: tsa-nginx
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/conf.d/default.conf:ro
      - /etc/letsencrypt:/etc/letsencrypt:ro
    depends_on:
      - backend
      - frontend
```

### SSL Setup with Certbot

```bash
# Install certbot on the VPS
sudo apt install certbot

# Get certificate (run BEFORE starting nginx with SSL)
sudo certbot certonly --standalone -d tsamaster.com -d www.tsamaster.com

# Auto-renewal (add to crontab)
0 12 * * * /usr/bin/certbot renew --quiet && docker restart tsa-nginx
```

---

## Section 4: CI/CD Pipeline (GitHub Actions)

**File**: `.github/workflows/deploy.yml`

```yaml
name: Deploy TSA Master

on:
  push:
    branches: [main]

jobs:
  test-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          java-version: '21'
          distribution: 'temurin'
      - name: Run tests
        run: mvn test -B
        working-directory: ./backend

  test-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - name: Install & build
        run: |
          npm ci
          npm run build
        working-directory: ./frontend

  deploy:
    needs: [test-backend, test-frontend]
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to VPS via SSH
        uses: appleboy/ssh-action@v1
        with:
          host: ${{ secrets.VPS_HOST }}
          username: ${{ secrets.VPS_USER }}
          key: ${{ secrets.VPS_SSH_KEY }}
          script: |
            cd /opt/tsa-master
            git pull origin main
            docker compose build
            docker compose up -d
            docker system prune -f
```

---

## Section 5: Development Setup (docker-compose.dev.yml)

**File**: `docker-compose.dev.yml`

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    container_name: tsa-postgres-dev
    environment:
      POSTGRES_DB: tsamaster
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "5432:5432"
    volumes:
      - postgres_dev_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    container_name: tsa-redis-dev
    ports:
      - "6379:6379"

volumes:
  postgres_dev_data:
```

**Usage**: `docker compose -f docker-compose.dev.yml up -d` to start only DB + Redis for local development.

---

## Section 6: Server Setup Script

**File**: `scripts/setup-vps.sh`

```bash
#!/bin/bash
# Run on a fresh Ubuntu 22.04 VPS

# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Install Docker Compose
sudo apt install docker-compose-plugin -y

# Install Certbot
sudo apt install certbot -y

# Create project directory
sudo mkdir -p /opt/tsa-master
sudo chown $USER:$USER /opt/tsa-master

# Clone repository
cd /opt/tsa-master
git clone https://github.com/YOUR_USERNAME/tsa-master.git .

# Setup environment
cp .env.example .env
nano .env  # Edit with production values

# Get SSL certificate
sudo certbot certonly --standalone -d tsamaster.com -d www.tsamaster.com

# Start services
docker compose up -d

echo "TSA Master is running!"
echo "Visit: https://tsamaster.com"
```

---

## Section 7: Agent Implementation Steps

1. Create `backend/Dockerfile`.
2. Create `frontend/Dockerfile`.
3. Add `output: 'standalone'` to `next.config.mjs`.
4. Create `docker-compose.yml` at project root.
5. Create `docker-compose.dev.yml` for local development.
6. Create `.env.example` with placeholder values.
7. Create `nginx/nginx.conf`.
8. Create `.github/workflows/deploy.yml`.
9. Create `scripts/setup-vps.sh`.
10. Add `.env` to `.gitignore`.
11. **Test locally**:
    a. `docker compose -f docker-compose.dev.yml up -d` (start Postgres + Redis).
    b. Run backend with `./mvnw spring-boot:run`.
    c. Run frontend with `npm run dev`.
    d. Test full Docker Compose build: `docker compose build && docker compose up`.
12. Verify all services start and communicate correctly.
