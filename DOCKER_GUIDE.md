# Hướng dẫn sử dụng Docker

## Yêu cầu

- Docker Desktop (Windows/Mac)
- Docker Compose

## Cài đặt

### 1. Tải Docker Desktop

- Windows: https://www.docker.com/products/docker-desktop
- Mac: https://www.docker.com/products/docker-desktop

### 2. Khởi động Docker

```bash
# Kiểm tra Docker đang chạy
docker --version
docker-compose --version
```

## Triển khai với Docker Compose

### 1. Tạo file .env

```bash
cd DACN
cp .env.example .env
# Chỉnh sửa .env với thông tin của bạn
```

### 2. Build và chạy

```bash
# Build images
docker-compose build

# Chạy tất cả services
docker-compose up -d

# Xem logs
docker-compose logs -f
```

### 3. Truy cập hệ thống

- **Frontend**: http://localhost
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs

### 4. Dừng hệ thống

```bash
# Dừng tất cả services
docker-compose down

# Dừng và xóa volumes
docker-compose down -v
```

## Cấu trúc Docker Compose

### Services

1. **db** - PostgreSQL với PostGIS
   - Image: `postgis/postgis:15-3.3`
   - Port: 5432
   - Volume: postgres_data

2. **backend** - FastAPI Backend
   - Build từ `./backend`
   - Port: 8000
   - Depends on: db

3. **frontend** - React Frontend
   - Build từ `./frontend`
   - Port: 80
   - Depends on: backend

## Quản lý containers

### Xem trạng thái

```bash
# Xem tất cả containers
docker-compose ps

# Xem logs của service cụ thể
docker-compose logs backend
docker-compose logs frontend
docker-compose logs db
```

### Restart service

```bash
# Restart service cụ thể
docker-compose restart backend
docker-compose restart frontend
docker-compose restart db

# Restart tất cả
docker-compose restart
```

### Exec vào container

```bash
# Exec vào backend container
docker-compose exec backend bash

# Exec vào frontend container
docker-compose exec frontend sh

# Exec vào database container
docker-compose exec db psql -U postgres -d web_gis_db
```

## Build lại images

```bash
# Build lại tất cả images
docker-compose build

# Build lại service cụ thể
docker-compose build backend
docker-compose build frontend

# Build không cache
docker-compose build --no-cache
```

## Quản lý volumes

```bash
# Xem volumes
docker volume ls

# Xóa volume cụ thể
docker volume rm DACN_postgres_data

# Xóa tất cả volumes không dùng
docker volume prune
```

## Backup database

```bash
# Backup database
docker-compose exec db pg_dump -U postgres web_gis_db > backup.sql

# Restore database
docker-compose exec -T db psql -U postgres web_gis_db < backup.sql
```

## Troubleshooting

### Lỗi port đã được sử dụng

```bash
# Kiểm tra port đang được sử dụng
netstat -ano | findstr :5432
netstat -ano | findstr :8000
netstat -ano | findstr :80

# Thay đổi port trong docker-compose.yml
```

### Lỗi build

```bash
# Xóa cache và build lại
docker-compose build --no-cache

# Xóa containers và build lại
docker-compose down
docker-compose build
docker-compose up
```

### Lỗi kết nối database

```bash
# Kiểm tra logs của db
docker-compose logs db

# Kiểm tra database đang chạy
docker-compose exec db pg_isready -U postgres

# Kết nối database
docker-compose exec db psql -U postgres -d web_gis_db
```

## Production deployment

### Sử dụng Docker Swarm

```bash
# Khởi tạo swarm
docker swarm init

# Deploy stack
docker stack deploy -c docker-compose.yml webgis

# Xem services
docker service ls
```

### Sử dụng Kubernetes

Tạo file `k8s-deployment.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: webgis-backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: webgis-backend
  template:
    metadata:
      labels:
        app: webgis-backend
    spec:
      containers:
      - name: backend
        image: webgis-backend:latest
        ports:
        - containerPort: 8000
        env:
        - name: DATABASE_URL
          value: "postgresql+psycopg2://postgres:postgres@db:5432/web_gis_db"
---
apiVersion: v1
kind: Service
metadata:
  name: webgis-backend-service
spec:
  selector:
    app: webgis-backend
  ports:
  - protocol: TCP
    port: 8000
    targetPort: 8000
  type: LoadBalancer
```

Deploy:

```bash
kubectl apply -f k8s-deployment.yaml
```

## Security considerations

1. **Không commit .env file** vào git
2. **Thay đổi SECRET_KEY** trong production
3. **Sử dụng HTTPS** cho production
4. **Cấu hình firewall** để bảo vệ ports
5. **Backup database** định kỳ
6. **Monitor logs** để phát hiện vấn đề

## Resources

- Docker Documentation: https://docs.docker.com/
- Docker Compose Documentation: https://docs.docker.com/compose/
- PostGIS Docker: https://hub.docker.com/r/postgis/postgis
