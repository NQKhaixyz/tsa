#!/bin/bash
set -euo pipefail

# =============================================================================
# TSA Master - VPS Setup Script
# Run on a fresh Ubuntu 22.04+ VPS
# Usage: sudo bash setup-vps.sh
# =============================================================================

DOMAIN="tsamaster.com"
PROJECT_DIR="/opt/tsa-master"
REPO_URL="https://github.com/YOUR_USERNAME/tsa-master.git"

echo "=== Updating system ==="
apt update && apt upgrade -y

echo "=== Installing Docker ==="
if ! command -v docker &> /dev/null; then
    curl -fsSL https://get.docker.com -o get-docker.sh
    sh get-docker.sh
    rm get-docker.sh
    usermod -aG docker $SUDO_USER 2>/dev/null || true
else
    echo "Docker already installed"
fi

echo "=== Installing Docker Compose plugin ==="
apt install -y docker-compose-plugin

echo "=== Installing Certbot ==="
apt install -y certbot

echo "=== Setting up firewall ==="
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

echo "=== Creating project directory ==="
mkdir -p "$PROJECT_DIR"
if [ -n "${SUDO_USER:-}" ]; then
    chown "$SUDO_USER:$SUDO_USER" "$PROJECT_DIR"
fi

echo "=== Cloning repository ==="
if [ ! -d "$PROJECT_DIR/.git" ]; then
    git clone "$REPO_URL" "$PROJECT_DIR"
else
    echo "Repository already cloned, pulling latest"
    cd "$PROJECT_DIR" && git pull origin main
fi

echo "=== Setting up environment ==="
cd "$PROJECT_DIR"
if [ ! -f .env ]; then
    cp .env.example .env
    echo "IMPORTANT: Edit /opt/tsa-master/.env with production values before starting!"
    echo "  nano $PROJECT_DIR/.env"
else
    echo ".env already exists, skipping"
fi

echo "=== Obtaining SSL certificate ==="
certbot certonly --standalone \
    -d "$DOMAIN" \
    -d "www.$DOMAIN" \
    --non-interactive \
    --agree-tos \
    --email "admin@$DOMAIN" \
    || echo "SSL cert setup failed - you can retry manually with: certbot certonly --standalone -d $DOMAIN"

echo "=== Setting up SSL auto-renewal ==="
systemctl enable certbot.timer 2>/dev/null || true

echo "=== Starting services ==="
cd "$PROJECT_DIR"
docker compose up -d

echo ""
echo "============================================="
echo "  TSA Master setup complete!"
echo "  Visit: https://$DOMAIN"
echo ""
echo "  REMINDER: Edit .env with production values"
echo "    nano $PROJECT_DIR/.env"
echo "    docker compose up -d  (to restart)"
echo "============================================="
