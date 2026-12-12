# Kiến trúc hệ thống Web GIS

## Tổng quan kiến trúc

Hệ thống được thiết kế theo kiến trúc 3 lớp:

```
┌─────────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER                        │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────┐  │
│  │   Web Browser   │  │   Mobile App    │  │   Desktop   │  │
│  │   (React.js)    │  │   (Future)      │  │   (Future)  │  │
│  └─────────────────┘  └─────────────────┘  └─────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                   APPLICATION LAYER                          │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              FastAPI Backend Server                   │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌──────────────┐  │   │
│  │  │   API       │  │   Services  │  │   Models     │  │   │
│  │  │  Routes     │  │  (QCVN,     │  │  (SQLAlchemy)│  │   │
│  │  │             │  │   Report)   │  │              │  │   │
│  │  └─────────────┘  └─────────────┘  └──────────────┘  │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    DATABASE LAYER                            │
│  ┌──────────────────────────────────────────────────────┐   │
│  │            PostgreSQL + PostGIS                        │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌──────────────┐  │   │
│  │  │  Spatial    │  │  Attribute  │  │   Indexes    │  │   │
│  │  │  Data       │  │  Data       │  │   (GiST)     │  │   │
│  │  └─────────────┘  └─────────────┘  └──────────────┘  │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## Chi tiết từng lớp

### 1. Presentation Layer (Lớp trình bày)

**Công nghệ:**
- React 18
- Vite (build tool)
- React Leaflet (bản đồ)
- Chart.js (biểu đồ)
- Tailwind CSS (styling)
- Axios (HTTP client)

**Components:**
- `MainMap.jsx`: Bản đồ chính với các lớp dữ liệu
- `TimeSlider.jsx`: Thanh trượt thời gian
- `AdminDashboard.jsx`: Dashboard quản trị
- `CitizenPortal.jsx`: Cổng phản ánh
- `Layout.jsx`: Layout chung

**Responsibilities:**
- Hiển thị giao diện người dùng
- Tương tác với người dùng
- Gọi API để lấy dữ liệu
- Hiển thị bản đồ và biểu đồ
- Xử lý form và input

### 2. Application Layer (Lớp ứng dụng)

**Công nghệ:**
- FastAPI (web framework)
- SQLAlchemy (ORM)
- GeoAlchemy2 (spatial ORM)
- PyJWT (authentication)
- ReportLab (PDF generation)
- pandas (data processing)

**Components:**
- `api/routes.py`: API routes cơ bản
- `api/gis_routes.py`: API GIS routes
- `services/qcvn_service.py`: QCVN service
- `services/report_service.py`: Report service
- `models/models.py`: Database models
- `schemas/schemas.py`: Data schemas

**Responsibilities:**
- Xử lý HTTP requests
- Validate dữ liệu
- Business logic
- Gọi database
- Tạo báo cáo
- Xác thực và phân quyền

### 3. Database Layer (Lớp dữ liệu)

**Công nghệ:**
- PostgreSQL 15
- PostGIS 3.3
- Spatial Index GiST

**Tables:**
- `quan_huyen`: Ranh giới quận/huyện
- `song_rach`: Mạng lưới sông rạch
- `co_so_xa_thai`: Cơ sở xả thải
- `diem_xa_thai`: Điểm xả thải
- `quan_trac_moi_truong`: Kết quả quan trắc
- `phan_anh_cong_dong`: Phản ánh cộng đồng
- `ndwi_theo_thang`: Dữ liệu NDWI
- `nguoi_dung`: Người dùng
- `phien_ban_qcvn`: Phiên bản QCVN

**Responsibilities:**
- Lưu trữ dữ liệu
- Xử lý truy vấn không gian
- Tối ưu hiệu suất với spatial index
- Đảm bảo tính toàn vẹn dữ liệu

## Luồng dữ liệu

### 1. Hiển thị bản đồ

```
User → Frontend → API → Database → API → Frontend → User
```

1. User mở trang web
2. Frontend gọi API `/api/diem-xa-thai/geojson`
3. API query database
4. Database trả về GeoJSON
5. Frontend hiển thị trên bản đồ

### 2. Đối chiếu QCVN

```
User → Frontend → API → QCVN Service → Database → API → Frontend → User
```

1. User nhập dữ liệu quan trắc
2. Frontend gọi API `/api/gis/qcvn/doi-chieu`
3. API gọi QCVN service
4. QCVN service tính toán Cmax
5. API trả về kết quả
6. Frontend hiển thị kết quả

### 3. Phân tích vùng đệm

```
User → Frontend → API → PostGIS → Database → API → Frontend → User
```

1. User chọn điểm xả thải và bán kính
2. Frontend gọi API `/api/gis/vung-dem/phan-tich`
3. API gọi hàm PostGIS `ST_Buffer`
4. PostGIS tính toán vùng đệm
5. API trả về GeoJSON
6. Frontend hiển thị vùng đệm

## Bảo mật

### 1. Authentication

- JWT token authentication
- Token expiration: 30 phút
- Refresh token mechanism

### 2. Authorization

- Role-based access control (RBAC)
- Roles: admin, quan_ly, chuyen_vien, nguoi_dan
- Permission-based access

### 3. Data Protection

- HTTPS encryption
- SQL injection prevention
- XSS prevention
- CORS configuration

## Hiệu suất

### 1. Database Optimization

- Spatial index GiST
- Query optimization
- Connection pooling
- Index on frequently queried columns

### 2. API Optimization

- Response caching
- Pagination
- Rate limiting
- Async processing

### 3. Frontend Optimization

- Code splitting
- Lazy loading
- Image optimization
- CDN for static assets

## Scalability

### 1. Horizontal Scaling

- Load balancer
- Multiple backend instances
- Database replication
- Redis cache

### 2. Vertical Scaling

- Increase server resources
- Optimize database
- Add indexes
- Tune queries

## Monitoring

### 1. Application Monitoring

- FastAPI logs
- Error tracking
- Performance monitoring
- Health checks

### 2. Database Monitoring

- PostgreSQL logs
- Query performance
- Connection monitoring
- Disk usage

### 3. Infrastructure Monitoring

- Server resources
- Network traffic
- Uptime monitoring
- Alert system

## Backup và Recovery

### 1. Database Backup

- Daily backup
- Point-in-time recovery
- Off-site backup
- Backup verification

### 2. Application Backup

- Code repository
- Configuration files
- Uploaded files
- Database dumps

## Deployment

### 1. Development

- Local development
- Docker Compose
- Hot reload
- Debug mode

### 2. Staging

- Test environment
- CI/CD pipeline
- Automated testing
- Performance testing

### 3. Production

- Kubernetes cluster
- Load balancer
- Auto-scaling
- Monitoring
- Disaster recovery
