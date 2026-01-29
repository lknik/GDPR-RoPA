#!/bin/bash
set -e

# Copperleaf Audit Desk - Production Build Script
# Creates a self-contained bundle ready for static hosting

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "==> Copperleaf Audit Desk - Production Build"
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Error: Node.js is required but not installed."
    echo "   Install from: https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Error: Node.js 18+ required (found v$NODE_VERSION)"
    exit 1
fi

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "==> Installing dependencies..."
    npm install
fi

# Clean previous build
echo "==> Cleaning previous build..."
rm -rf dist

# Run production build
echo "==> Building production bundle..."
npm run build

# Verify build output
if [ ! -f "dist/index.html" ]; then
    echo "❌ Error: Build failed - dist/index.html not found"
    exit 1
fi

# Create bundle info
BUILD_DATE=$(date -u +"%Y-%m-%d %H:%M:%S UTC")
BUILD_SIZE=$(du -sh dist | cut -f1)

echo ""
echo "✅ Build complete!"
echo ""
echo "   Output:    dist/"
echo "   Size:      $BUILD_SIZE"
echo "   Date:      $BUILD_DATE"
echo ""
echo "   Contents:"
ls -la dist/
echo ""
echo "==> Next steps:"
echo "   1. Copy the 'dist/' folder to your web server"
echo "   2. Serve index.html as the entry point"
echo "   3. See INSTALL.md for hosting options"
