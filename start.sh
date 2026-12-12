#!/bin/bash
# Script khởi động nhanh hệ thống Web GIS - 1 port duy nhất (8000)

set -e

echo "========================================="
echo "Hệ thống Web GIS - Khởi động nhanh"
echo "========================================="
echo ""

# Kiểm tra Python
if ! command -v python3 &> /dev/null; then
    echo "✗ Python3 chưa được cài đặt"
    exit 1
fi

echo "✓ Python3: $(python3 --version)"

# Kiểm tra Node.js
if ! command -v node &> /dev/null; then
    echo "✗ Node.js chưa được cài đặt"
    exit 1
fi

echo "✓ Node.js: $(node --version)"

# Kiểm tra PostgreSQL
if ! command -v psql &> /dev/null; then
    echo "✗ PostgreSQL chưa được cài đặt"
    exit 1
fi

echo "✓ PostgreSQL: $(psql --version)"

# Khởi tạo database
echo ""
echo "Đang khởi tạo database..."
python3 init_db.py

# Cài đặt backend dependencies
echo ""
echo "Đang cài đặt backend dependencies..."
cd backend
if [ ! -d "venv" ]; then
    python3 -m venv venv
    source venv/bin/activate
    pip install -r requirements.txt
else
    source venv/bin/activate
fi

# Cài đặt và build frontend
echo ""
echo "Đang cài đặt và build frontend..."
cd ../frontend
npm install
npm run build

# Khởi động server (serve cả frontend + backend trên port 8000)
echo ""
echo "Khởi động Server tại http://localhost:8000 ..."
cd ../backend
source venv/bin/activate
python -m app.main
