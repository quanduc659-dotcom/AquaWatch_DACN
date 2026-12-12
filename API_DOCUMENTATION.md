# Tài liệu API chi tiết

## Base URL
- Development: `http://localhost:8000`
- Production: `https://yourdomain.com`

## Authentication
Hệ thống sử dụng JWT để xác thực. Tất cả các endpoint (trừ một số endpoint công khai) đều yêu cầu token.

### Lấy token
```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "password"
}
```

Response:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "username": "admin",
    "ho_ten": "Quản trị viên",
    "vai_tro": "admin"
  }
}
```

## API Endpoints

### 1. Quan Huyện

#### Lấy danh sách quận/huyện
```http
GET /api/quan-huyen
```

Response:
```json
[
  {
    "id": 1,
    "ma_quan_huyen": "Q1",
    "ten_quan_huyen": "Quận 1",
    "loai": "quan",
    "created_at": "2024-01-01T00:00:00"
  }
]
```

#### Lấy GeoJSON quận/huyện
```http
GET /api/quan-huyen/{ma_quan_huyen}/geojson
```

Response:
```json
{
  "type": "Feature",
  "geometry": { ... },
  "properties": {
    "ma": "Q1",
    "ten": "Quận 1"
  }
}
```

### 2. Sông Rạch

#### Lấy danh sách sông rạch
```http
GET /api/song-rach
```

#### Lấy GeoJSON sông rạch
```http
GET /api/song-rach/geojson
```

Response:
```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "geometry": { ... },
      "properties": {
        "ma": "SG",
        "ten": "Sông Sài Gòn",
        "loai": "song_nuoc_ngot",
        "do_dai_km": 50.0
      }
    }
  ]
}
```

### 3. Điểm Xả Thải

#### Lấy danh sách điểm xả thải
```http
GET /api/diem-xa-thai
```

Query parameters:
- `ma_quan_huyen` (optional): Mã quận/huyện
- `trang_thai` (optional): Trạng thái

#### Lấy GeoJSON điểm xả thải
```http
GET /api/diem-xa-thai/geojson
```

Query parameters:
- `ma_quan_huyen` (optional): Mã quận/huyện

#### Lấy chi tiết điểm xả thải
```http
GET /api/diem-xa-thai/{diem_id}
```

### 4. Quan Trắc Môi Trường

#### Lấy danh sách quan trắc
```http
GET /api/quan-trac
```

Query parameters:
- `diem_xa_thai_id` (optional): ID điểm xả thải
- `tu_ngay` (optional): Ngày bắt đầu
- `den_ngay` (optional): Ngày kết thúc
- `trang_thai` (optional): Trạng thái QCVN

#### Thêm quan trắc
```http
POST /api/quan-trac
Content-Type: application/json

{
  "diem_xa_thai_id": 1,
  "ngay_quan_trac": "2024-01-15",
  "ph": 7.2,
  "cod": 180.5,
  "bod5": 65.3,
  "ss": 120.4,
  "dau_mo_mg_l": 3.2,
  "heavy_metal_mb": 0.3,
  "luong_thai_m3_ngay": 500.0
}
```

### 5. Phản Ánh Cộng Đồng

#### Lấy danh sách phản ánh
```http
GET /api/phan-anh
```

Query parameters:
- `trang_thai` (optional): Trạng thái
- `loai_phan_anh` (optional): Loại phản ánh

#### Gửi phản ánh
```http
POST /api/phan-anh
Content-Type: application/json

{
  "ten_nguoi_gui": "Nguyễn Văn A",
  "so_dien_thoai": "0901234567",
  "email": "nguyenvana@example.com",
  "dia_chi": "Quận 1, TP.HCM",
  "toa_do_lon": 106.7009,
  "toa_do_lat": 10.7769,
  "noi_dung": "Nước sông có mùi hôi",
  "loai_phan_anh": "nuoc_o_nhiem",
  "muc_do_uu_tien": "cao"
}
```

#### Cập nhật trạng thái phản ánh
```http
PUT /api/phan-anh/{phan_anh_id}/cap-nhat-trang-thai
Content-Type: application/json

{
  "trang_thai": "da_xu_ly",
  "nguoi_xu_ly": "Nguyễn Văn B",
  "ket_qua_xu_ly": "Đã xử lý xong"
}
```

### 6. NDWI

#### Lấy dữ liệu NDWI
```http
GET /api/ndwi
```

Query parameters:
- `nam` (optional): Năm
- `thang` (optional): Tháng

### 7. Người Dùng

#### Lấy danh sách người dùng
```http
GET /api/nguoi-dung
```

#### Tạo người dùng
```http
POST /api/nguoi-dung
Content-Type: application/json

{
  "username": "user1",
  "password": "password123",
  "ho_ten": "Nguyễn Văn A",
  "email": "user@example.com",
  "vai_tro": "chuyen_vien"
}
```

### 8. GIS API - Đối Chiếu QCVN

#### Đối chiếu QCVN
```http
POST /api/gis/qcvn/doi-chieu
Content-Type: application/json

{
  "diem_xa_thai_id": 1,
  "ngay_quan_trac": "2024-01-15",
  "chi_so": "cod",
  "gia_tri_do": 200.0,
  "luong_nguon_tiep_nhan": 1000.0,
  "luong_nguon_thai": 500.0
}
```

Response:
```json
{
  "chi_so": "cod",
  "gia_tri_do": 200.0,
  "c_max": 105.0,
  "kq": 0.7,
  "kf": 3.0,
  "trang_thai": "VI_PHAM",
  "don_vi": "mg/L",
  "ghi_chu": "COD"
}
```

#### Lưu quan trắc
```http
POST /api/gis/qcvn/luu-quan-trac
Content-Type: application/json

{
  "diem_xa_thai_id": 1,
  "ngay_quan_trac": "2024-01-15",
  "ph": 7.2,
  "cod": 180.5,
  "bod5": 65.3,
  "ss": 120.4,
  "luong_thai_m3_ngay": 500.0
}
```

### 9. GIS API - Phân Tích Vùng Đệm

#### Phân tích vùng đệm
```http
POST /api/gis/vung-dem/phan-tich
Content-Type: application/json

{
  "diem_xa_thai_id": 1,
  "ban_kinh_m": 1000.0
}
```

Response:
```json
{
  "vung_dem_geojson": {
    "type": "Polygon",
    "coordinates": [ ... ]
  },
  "danh_sach_nhay_cam": [
    {
      "loai_doi_tuong": "khu_dan_cu",
      "ten_doi_tuong": "Khu dân cư",
      "khoang_cach_m": 0.0
    },
    {
      "loai_doi_tuong": "song_rach",
      "ten_doi_tuong": "Sông Sài Gòn",
      "khoang_cach_m": 50.0
    }
  ],
  "ban_kinh_m": 1000.0
}
```

#### Đếm người dân trong vùng đệm
```http
POST /api/gis/vung-dem/dem-nguoi-dan
Content-Type: application/json

{
  "diem_xa_thai_id": 1,
  "ban_kinh_m": 1000.0
}
```

Response:
```json
{
  "so_quan_huyen_bi_anh_huong": 2,
  "dan_so_uoc_tinh": 1000000,
  "ban_kinh_m": 1000.0
}
```

### 10. GIS API - Báo Cáo

#### Xuất báo cáo Excel
```http
POST /api/gis/bao-cao/excel
Content-Type: application/json

{
  "diem_xa_thai_id": 1,
  "tu_ngay": "2024-01-01",
  "den_ngay": "2024-12-31",
  "loai_bao_cao": "excel"
}
```

Response:
```json
{
  "message": "Xuất báo cáo Excel thành công",
  "filepath": "reports/bao_cao_quan_trac_20240115_120000.xlsx",
  "download_url": "/downloads/bao_cao_quan_trac_20240115_120000.xlsx"
}
```

#### Xuất biên bản PDF
```http
POST /api/gis/bao-cao/pdf
Content-Type: application/json

{
  "diem_xa_thai_id": 1,
  "tu_ngay": "2024-01-01",
  "den_ngay": "2024-12-31",
  "loai_bao_cao": "pdf"
}
```

Response:
```json
{
  "message": "Xuất biên bản PDF thành công",
  "filepath": "reports/bien_ban_kiem_tra_DXT1_20240115.pdf",
  "download_url": "/downloads/bien_ban_kiem_tra_DXT1_20240115.pdf"
}
```

#### Lấy thống kê
```http
GET /api/gis/bao-cao/thong-ke?nam=2024
```

Response:
```json
{
  "tong_so_lan_quan_trac": 1500,
  "thong_ke_trang_thai": {
    "DAT": 1200,
    "CANH_BAO": 200,
    "VI_PHAM": 100
  },
  "thong_ke_chi_so": {
    "ph": {"sum": 10000, "count": 1500, "avg": 6.67},
    "cod": {"sum": 150000, "count": 1500, "avg": 100.0},
    "bod5": {"sum": 50000, "count": 1500, "avg": 33.33},
    "ss": {"sum": 80000, "count": 1500, "avg": 53.33}
  },
  "nam": 2024
}
```

### 11. Upload Ảnh

#### Upload ảnh
```http
POST /api/gis/upload/anh
Content-Type: multipart/form-data

file: [image file]
```

Response:
```json
{
  "message": "Upload ảnh thành công",
  "filename": "abc123.jpg",
  "filepath": "uploads/phan_anh/abc123.jpg",
  "url": "/uploads/phan_anh/abc123.jpg"
}
```

### 12. Health Check

#### Kiểm tra sức khỏe hệ thống
```http
GET /api/gis/health
```

Response:
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T12:00:00.000000",
  "version": "1.0.0"
}
```

## Error Responses

### 400 Bad Request
```json
{
  "detail": "Chỉ số không tồn tại trong QCVN"
}
```

### 404 Not Found
```json
{
  "detail": "Điểm xả thải không tồn tại"
}
```

### 500 Internal Server Error
```json
{
  "detail": "Lỗi hệ thống"
}
```

## Rate Limiting

API có rate limiting để bảo vệ hệ thống:
- 100 requests/phút cho mỗi IP
- 1000 requests/giờ cho mỗi user

## Pagination

Các endpoint trả về danh sách đều hỗ trợ pagination:

```http
GET /api/quan-trac?page=1&limit=50
```

Response:
```json
{
  "data": [ ... ],
  "total": 1500,
  "page": 1,
  "limit": 50,
  "pages": 30
}
```
