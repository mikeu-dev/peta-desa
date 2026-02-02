#!/bin/sh
set -e

echo "Running migrations..."
node scripts/migrate.js

echo "Starting application..."
node build
