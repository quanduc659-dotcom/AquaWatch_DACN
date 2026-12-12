# Hướng dẫn triển khai chi tiết

## I. Chuẩn bị môi trường

### 1.1. Cài đặt PostgreSQL và PostGIS

```bash
# Ubuntu/Debian
sudo apt-get update
sudo apt-get install postgresql-15 postgresql-15-postgis-3

# Khởi động PostgreSQL
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### 1.2. Tạo database

```bash
# Kết nối PostgreSQL
sudo -u postgres psql

# Tạo database
CREATE DATABASE web_gis_db;

# Kết nối database và tạo extension PostGIS
\c web_gis_db
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

# Thoát
\q
```

## II. Triển khai Database

### 2.1. Chạy SQL script tạo bảng

```bash
# Kết nối database và chạy script
psql -U postgres -d web_gis_db -f database/01_create_postgis_tables.sql
```

### 2.2. Chèn dữ liệu mẫu (tùy chọn)

```bash
psql -U postgres -d web_gis_db -f database/02_sample_data.sql
```

## III. Triển khai Backend

### 3.1. Cài đặt Python và dependencies

```bash
# Cài đặt Python 3.10+
python --version

# Tạo virtual environment
python -m venv venv
source venv/bin/activate  # Linux/Mac
# hoặc
venv\Scripts\activate  # Windows

# Cài đặt dependencies
cd backend
pip install -r requirements.txt
```

### 3.2. Cấu hình môi trường

```bash
# Tạo file .env từ template
cp .env.example .env

# Chỉnh sửa .env với thông tin database của bạn
nano .env
```

Nội dung `.env` mẫu:

```env
DATABASE_URL=postgresql+psycopg2://postgres:postgres@localhost:5432/web_gis_db
SECRET_KEY=your-secret-key-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
BACKEND_CORS_ORIGINS=["http://localhost:5173","http://localhost:3000"]
UPLOAD_DIR=uploads
MAX_UPLOAD_SIZE=10485760
DEBUG=True
```

### 3.3. Chạy Backend

```bash
# Chạy development server
python -m app.main

# Hoặc dùng uvicorn trực tiếp
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Backend sẽ chạy tại: `http://localhost:8000`

### 3.4. Kiểm tra API

```bash
# Truy cập documentation
http://localhost:8000/docs

# Hoặc dùng curl
curl http://localhost:8000/api/gis/health
```

## IV. Triển khai Frontend

### 4.1. Cài đặt Node.js

```bash
# Kiểm tra phiên bản
node --version  # Cần >= 18.0.0
npm --version
```

### 4.2. Cài đặt dependencies

```bash
cd frontend
npm install
```

### 4.3. Chạy Frontend

```bash
# Development mode
npm run dev

# Production build
npm run build
npm run preview
```

Frontend sẽ chạy tại: `http://localhost:5173`

## V. Cấu hình Production

### 5.1. Backend Production

```bash
# Cài đặt gunicorn
pip install gunicorn

# Chạy production
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4

# Hoặc dùng gunicorn
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

### 5.2. Frontend Production

```bash
# Build production
npm run build

# Serve static files
npm run preview
# hoặc dùng nginx
```

### 5.3. Nginx Configuration

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    # Frontend
    location / {
        root /path/to/frontend/dist;
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Uploads
    location /uploads {
        proxy_pass http://localhost:8000/uploads;
    }

    # Downloads
    location /downloads {
        proxy_pass http://localhost:8000/downloads;
    }
}
```

## VI. Bảo mật

### 6.1. Cấu hình JWT

- Thay đổi `SECRET_KEY` trong `.env`
- Sử dụng secret key dài và ngẫu nhiên
- Không commit `.env` vào git

### 6.2. Cấu hình CORS

- Chỉ cho phép origins cần thiết
- Không sử dụng `*` trong production

### 6.3. HTTPS

- Sử dụng SSL/TLS cho production
- Cấu hình Let's Encrypt hoặc certificate khác

## VII. Backup và Monitoring

### 7.1. Backup Database

```bash
# Backup
pg_dump -U postgres web_gis_db > backup_$(date +%Y%m%d).sql

# Restore
psql -U postgres web_gis_db < backup_20240101.sql
```

### 7.2. Monitoring

- Sử dụng `pg_stat_statements` để monitor queries
- Sử dụng logs từ FastAPI
- Sử dụng logs từ PostgreSQL

## VIII. Troubleshooting

### 8.1. Lỗi kết nối database

```bash
# Kiểm tra PostgreSQL đang chạy
sudo systemctl status postgresql

# Kiểm tra connection
psql -U postgres -d web_gis_db -c "SELECT version();"
```

### 8.2. Lỗi import

```bash
# Kiểm tra Python version
python --version  # Cần >= 3.10

# Cài đặt lại dependencies
pip install -r requirements.txt --upgrade
```

### 8.3. Lỗi frontend

```bash
# Xóa node_modules và cài đặt lại
rm -rf node_modules package-lock.json
npm install

# Clear cache
npm run build -- --mode development
```

## IX. Tài liệu tham khảo

- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [PostGIS Documentation](https://postgis.net/documentation/)
- [React Documentation](https://react.dev/)
- [Leaflet Documentation](https://leafletjs.com/)
- [Tailwind CSS Documentation](https://tailwindcss.com/)

## X. Liên hệ hỗ trợ

Khoa CNTT, Trường Đại học Tài nguyên và Môi trường TP.HCM
Email: support@webgis.vn
