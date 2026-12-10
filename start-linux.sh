#!/usr/bin/env bash
set -e

APP_DIR="$(cd "$(dirname "$0")" && pwd)"
echo "🏫 Setting up School App for MX Linux in $APP_DIR..."

if ! command -v node >/dev/null 2>&1; then
  echo "❌ Node.js is not installed. Run:"
  echo "   curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -"
  echo "   sudo apt-get install -y nodejs"
  exit 1
fi

NODE_MAJOR="$(node -p "process.versions.node.split('.')[0]")"
if [ "$NODE_MAJOR" -lt 22 ]; then
  echo "❌ Node.js v22+ is required (found $(node -v)). Please upgrade to Node 22+."
  exit 1
fi

# Ensure backend/.env exists
if [ ! -f "$APP_DIR/backend/.env" ]; then
  echo "Creating backend/.env from .env.example..."
  cp "$APP_DIR/backend/.env.example" "$APP_DIR/backend/.env"
fi

echo "📦 Installing backend dependencies..."
cd "$APP_DIR/backend"
npm install --omit=dev

echo "📦 Installing frontend dependencies & building production UI..."
cd "$APP_DIR/frontend"
npm install
npm run build

echo "🚀 Starting School App production server on port 5000..."
cd "$APP_DIR/backend"
NODE_ENV=production node src/index.js
