#!/bin/bash
# Hire Master - PostgreSQL backup script

set -euo pipefail

# Config
BACKUP_DIR="${BACKUP_DIR:-/backups}"
DB_CONTAINER="${DB_CONTAINER:-hire-master-db}"
POSTGRES_USER="${POSTGRES_USER:-hire_master}"
POSTGRES_DB="${POSTGRES_DB:-hire_master}"
RETAIN_DAYS="${RETAIN_DAYS:-7}"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/hire-master-$TIMESTAMP.sql.gz"

echo "[$(date)] Starting backup..."

# Create backup directory
mkdir -p "$BACKUP_DIR"

# Dump and compress
docker exec "$DB_CONTAINER" pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB" | gzip > "$BACKUP_FILE"

echo "[$(date)] Backup saved to: $BACKUP_FILE"

# Remove old backups
find "$BACKUP_DIR" -name "hire-master-*.sql.gz" -mtime +$RETAIN_DAYS -delete
echo "[$(date)] Old backups (>${RETAIN_DAYS} days) removed"

echo "[$(date)] Backup completed successfully"
