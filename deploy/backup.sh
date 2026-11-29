#!/usr/bin/env bash
# Nightly backup of the database and uploaded course files. Keeps 14 days.
# Install (as root):  cp deploy/backup.sh /usr/local/bin/stats2econo-backup && chmod +x /usr/local/bin/stats2econo-backup
# Cron (as root):     echo "30 2 * * * root /usr/local/bin/stats2econo-backup" > /etc/cron.d/stats2econo-backup
set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-/var/backups/stats2econo}"
STORAGE_DIR="${STORAGE_DIR:-/var/lib/stats2econo/storage}"
DB_NAME="${DB_NAME:-stats2econo}"
KEEP_DAYS="${KEEP_DAYS:-14}"
STAMP="$(date +%F)"

mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR"

sudo -u postgres pg_dump "$DB_NAME" | gzip > "$BACKUP_DIR/db-$STAMP.sql.gz"
tar czf "$BACKUP_DIR/files-$STAMP.tgz" -C "$(dirname "$STORAGE_DIR")" "$(basename "$STORAGE_DIR")"

find "$BACKUP_DIR" -type f -mtime +"$KEEP_DAYS" -delete
echo "Backup written to $BACKUP_DIR ($STAMP)"
