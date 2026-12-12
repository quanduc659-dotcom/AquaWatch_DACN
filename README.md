# Web GIS - Quản lý Điểm Xả Thải Môi trường TP.HCM

## Tổng quan

Hệ thống Web GIS hoàn chỉnh để quản lý và giám sát các điểm xả thải môi trường trên địa bàn TP. Hồ Chí Minh giai đoạn 2020-2026.

## Công nghệ sử dụng

- **Backend**: FastAPI, PostgreSQL/PostGIS, SQLAlchemy, GeoAlchemy2
- **Frontend**: React 18, Vite, React Leaflet, Chart.js, Tailwind CSS
- **Database**: PostgreSQL 15 + PostGIS 3.3

## Cấu trúc dự án

```
DACN/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── routes.py          # API routes cơ bản
│   │   │   └── gis_routes.py      # API GIS routes
│   │   ├── models/
│   │   │   └── models.py          # SQLAlchemy models
│   │   ├── schemas/
│   │   │   └── schemas.py         # Pydantic schemas
│   │   ├── services/
│   │   │   ├── qcvn_service.py    # QCVN service
│   │   │   └── report_service.py  # Report service
│   │   ├── database.py            # Database connection
│   │   ├── config.py              # Configuration
│   │   └── main.py                # FastAPI app
│   ├── requirements.txt
│   ├── .env.example
│   └── README.md
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── MainMap.jsx        # Component bản đồ
│   │   │   ├── TimeSlider.jsx     # Component time-slider
│   │   │   ├── AdminDashboard.jsx # Component dashboard
│   │   │   ├── CitizenPortal.jsx  # Component cổng phản ánh
│   │   │   └── Layout.jsx         # Component layout
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── public/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── README.md
│
├── database/
│   ├── 01_create_postgis_tables.sql  # SQL script tạo bảng
│   └── 02_sample_data.sql            # Dữ liệu mẫu
│
├── TEST_CASES.md                   # Test cases
├── DEPLOYMENT.md                   # Hướng dẫn triển khai
└── README.md                       # Tài liệu này
```

## Tính năng chính

### 1. Quản lý bản đồ số không gian đa lớp
- Ranh giới 22 quận/huyện/TP. Thủ Đức
- Mạng lưới sông rạch nội thành & sông Sài Gòn - Đồng Nai
- Hơn 500 điểm xả thải (giai đoạn 2020-2026)

### 2. Đối sánh tiêu chuẩn môi trường QCVN
- QCVN 40:2011/BTNMT (nước thải công nghiệp)
- QCVN 14:2008/BTNMT (nước thải sinh hoạt)
- Công thức Cmax = C × Kq × Kf
- Gán nhãn trạng thái: DAT, CANH_BAO, VI_PHAM

### 3. Phân tích vùng đệm ảnh hưởng sự cố
- ST_Buffer với bán kính 200m, 500m, 1km, 5km
- Chuyển đổi tọa độ EPSG 4326 → 5899 → 4326
- Danh sách đối tượng nhạy cảm bị ảnh hưởng

### 4. Trực quan hóa chuỗi thời gian
- Time-Slider 2020-2026
- Dữ liệu NDWI Sentinel-2 từ Google Earth Engine
- Mật độ ô nhiễm theo tháng/năm

### 5. Cổng phản ánh môi trường
- Gắn vị trí GPS
- Upload ảnh hiện trường
- Gửi phản ánh

### 6. Xuất báo cáo
- Excel (pandas/openpyxl)
- PDF biên bản kiểm tra với QR Code & Snapshot bản đồ

## Cài đặt nhanh

### 1. Chuẩn bị Database

```bash
# Tạo database PostGIS
psql -U postgres -c "CREATE DATABASE web_gis_db;"

# Chạy SQL script
psql -U postgres -d web_gis_db -f database/01_create_postgis_tables.sql
```

### 2. Backend

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# Chỉnh sửa .env với thông tin database
python -m app.main
```

Backend chạy tại: `http://localhost:8000`

### 3. Frontend

```bash
cd frontend
npm install
npm run build
```

> Hệ thống chạy trên **1 port duy nhất** `http://localhost:8000` —
> FastAPI serve luôn frontend đã build (SPA). Chỉ khi dev frontend
> mới cần `npm run dev` (port 5173, proxy `/api` về 8000).

## Truy cập hệ thống

- **Web App**: `http://localhost:8000`
- **API Documentation**: `http://localhost:8000/docs`

## Test Cases

Xem file `TEST_CASES.md` để biết chi tiết các kịch bản thử nghiệm.

## Tông màu thiết kế

- **Xanh dương (#0284c7)**: Thủy văn, sông rạch, API/GIS core elements
- **Xanh lá cây (#16a34a)**: Môi trường sinh thái, trạng thái ĐẠT chuẩn (DAT)
- **Nâu (#b45309)**: Đất đai, địa hình, cơ sở công nghiệp, khung điều hướng
- **Vàng (#eab308)**: Cảnh báo (CANH_BAO)
- **Đỏ (#dc2626)**: Vi phạm (VI_PHAM)

## Liên hệ

Khoa CNTT, Trường Đại học Tài nguyên và Môi trường TP.HCM
