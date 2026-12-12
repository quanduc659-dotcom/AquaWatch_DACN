# Web GIS Backend - Quản lý Điểm Xả Thải Môi trường TP.HCM

## Cài đặt

```bash
# Cài đặt dependencies
pip install -r requirements.txt

# Tạo database PostGIS (xem database/01_create_postgis_tables.sql)
# Kết nối và chạy SQL script

# Chạy server
python -m app.main
```

## Dependencies

- fastapi
- uvicorn[standard]
- sqlalchemy
- geoalchemy2
- psycopg2-binary
- pydantic-settings
- python-jose[cryptography]
- passlib[bcrypt]
- python-multipart
- reportlab
- pandas
- openpyxl
- qrcode[pil]
- python-dateutil

## API Endpoints

### API Cơ bản (/api)

- `GET /api/quan-huyen` - Lấy danh sách quận/huyện
- `GET /api/quan-huyen/{ma}/geojson` - Lấy GeoJSON ranh giới
- `GET /api/song-rach` - Lấy danh sách sông rạch
- `GET /api/song-rach/geojson` - Lấy GeoJSON sông rạch
- `GET /api/diem-xa-thai` - Lấy danh sách điểm xả thải
- `GET /api/diem-xa-thai/geojson` - Lấy GeoJSON điểm xả thải
- `GET /api/diem-xa-thai/{id}` - Chi tiết điểm xả thải
- `GET /api/quan-trac` - Lấy danh sách quan trắc
- `POST /api/quan-trac` - Thêm quan trắc
- `GET /api/phan-anh` - Lấy danh sách phản ánh
- `POST /api/phan-anh` - Gửi phản ánh
- `GET /api/ndwi` - Lấy dữ liệu NDWI
- `GET /api/nguoi-dung` - Lấy danh sách người dùng
- `POST /api/nguoi-dung` - Tạo người dùng

### API GIS (/api/gis)

- `POST /api/gis/qcvn/doi-chieu` - Đối chiếu QCVN
- `POST /api/gis/qcvn/luu-quan-trac` - Lưu quan trắc
- `POST /api/gis/vung-dem/phan-tich` - Phân tích vùng đệm
- `POST /api/gis/vung-dem/dem-nguoi-dan` - Đếm người dân trong vùng đệm
- `POST /api/gis/bao-cao/excel` - Xuất báo cáo Excel
- `POST /api/gis/bao-cao/pdf` - Xuất biên bản PDF
- `GET /api/gis/bao-cao/thong-ke` - Lấy thống kê
- `POST /api/gis/upload/anh` - Upload ảnh
- `GET /api/gis/health` - Health check

## Cấu trúc thư mục

```
backend/
├── app/
│   ├── api/
│   │   ├── routes.py          # API routes cơ bản
│   │   └── gis_routes.py      # API GIS routes
│   ├── models/
│   │   └── models.py          # SQLAlchemy models
│   ├── schemas/
│   │   └── schemas.py         # Pydantic schemas
│   ├── services/
│   │   ├── qcvn_service.py    # QCVN service
│   │   └── report_service.py  # Report service
│   ├── database.py            # Database connection
│   ├── config.py              # Configuration
│   └── main.py                # FastAPI app
├── requirements.txt
└── .env
```

## Cấu hình môi trường

Tạo file `.env`:

```env
DATABASE_URL=postgresql+psycopg2://postgres:postgres@localhost:5432/web_gis_db
SECRET_KEY=your-secret-key-change-in-production
DEBUG=True
BACKEND_CORS_ORIGINS=["http://localhost:5173"]
```

## Cách đối chiếu QCVN

Công thức: **Cmax = C × Kq × Kf**

- **C**: Giá trị tiêu chuẩn (theo QCVN)
- **Kq**: Hệ số theo lưu lượng nguồn tiếp nhận Q
- **Kf**: Hệ số theo lưu lượng nguồn thải F

### Bảng hệ số Kq:

| Q (m³/ngày) | Kq |
|-------------|-----|
| < 50 | 0.2 |
| 50-100 | 0.3 |
| 100-500 | 0.5 |
| 500-1000 | 0.7 |
| > 1000 | 1.0 |

### Bảng hệ số Kf:

| F (m³/ngày) | Kf |
|-------------|-----|
| < 50 | 1.0 |
| 50-100 | 1.5 |
| 100-500 | 2.0 |
| 500-1000 | 3.0 |
| > 1000 | 5.0 |

## Phân tích vùng đệm

Sử dụng hàm PostGIS `ST_Buffer` với chuyển đổi EPSG:
- EPSG 4326 (WGS-84) → EPSG 5899 (VN-2000) → Tính toán → Về EPSG 4326

## Báo cáo

- **Excel**: Xuất dữ liệu quan trắc ra Excel
- **PDF**: Biên bản kiểm tra với QR Code xác thực
