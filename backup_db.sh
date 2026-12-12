#!/bin/bash
# Script backup database

set -e

TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="backups"
BACKUP_FILE="$BACKUP_DIR/web_gis_db_$TIMESTAMP.sql"

# Tạo thư mục backup nếu chưa có
mkdir -p $BACKUP_DIR

echo "========================================="
echo "Backup Database Web GIS"
echo "========================================="
echo ""

# Kiểm tra PostgreSQL
if ! command -v pg_dump &> /dev/null; then
    echo "[X] pg_dump chưa được cài đặt"
    exit 1
fi

# Backup database
echo "Đang backup database..."
pg_dump -U postgres web_gis_db > $BACKUP_FILE

# Kiểm tra file backup
echo "Đang kiểm tra file backup..."
if [ -f $BACKUP_FILE ]; then
    SIZE=$(du -h $BACKUP_FILE | cut -f1)
    echo "[OK] Backup thành công"
    echo "  File: $BACKUP_FILE"
    echo "  Size: $SIZE"
else
    echo "[X] Backup thất bại"
    exit 1
fi

# Xóa backup cũ hơn 30 ngày
echo ""
echo "Đang xóa backup cũ hơn 30 ngày..."
find $BACKUP_DIR -name "*.sql" -mtime +30 -delete

# Danh sách backup
echo ""
echo "Danh sách backup:"
ls -lh $BACKUP_DIR/*.sql | tail -10

echo ""
echo "========================================="
echo "Backup hoàn tất!"
echo "========================================="
