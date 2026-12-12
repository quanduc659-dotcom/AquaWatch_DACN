# AquaWatch HCMC — Hệ thống Web GIS Quản lý & Giám sát Điểm Xả Thải Môi trường TP.HCM (2020 – 2026)

Hệ thống Web GIS quản lý, giám sát các cơ sở và điểm xả thải môi trường trên địa bàn TP. Hồ Chí Minh giai đoạn **2020 – 2026**, tích hợp đối soát quy chuẩn **QCVN 40:2011/BTNMT**, **QCVN 14:2008/BTNMT**, phân tích vùng đệm không gian **PostGIS**, chuỗi thời gian chỉ số nước **NDWI (Sentinel-2)**, cổng phản ánh cộng đồng có kiểm duyệt 2 lớp, thông báo theo vai trò và xuất báo cáo **PDF (có QR Code)** / **Excel**.

---

## 1. Công nghệ sử dụng

- **Backend:** Python 3.11+, FastAPI, SQLAlchemy, GeoAlchemy2, Pydantic, ReportLab, OpenPyXL, PyJWT (`HS256`)
- **Frontend:** React 18, Vite 5, React Leaflet, Chart.js, Tailwind CSS
- **Database:** PostgreSQL 15+ tích hợp **PostGIS 3.3 / 3.4**

---

## 2. Yêu cầu môi trường (Cài trước khi chạy)

1. **Git**
2. **Python 3.11+** (khuyến nghị Python 3.11 hoặc 3.12, nhớ tick *Add Python to PATH* khi cài)
3. **Node.js 18+ / 20+** (kèm `npm`)
4. **PostgreSQL 15+** kèm tiện ích mở rộng **PostGIS** (cài qua Stack Builder khi cài PostgreSQL trên Windows)

---

## 3. Hướng dẫn Pull về & Cài đặt chạy 100% từ đầu (Windows)

### Bước 1: Clone repository về máy

```bash
git clone https://github.com/quanduc659-dotcom/AquaWatch_DACN.git
cd AquaWatch_DACN
```

### Bước 2: Tạo Database PostgreSQL + PostGIS

Mở **pgAdmin** hoặc **SQL Shell (psql)** và tạo database `web_gis_db` có bật extension `postgis`:

```sql
CREATE DATABASE web_gis_db;
\c web_gis_db
CREATE EXTENSION IF NOT EXISTS postgis;
```

Hoặc chạy nhanh bằng dòng lệnh (PowerShell / CMD):

```powershell
createdb -U postgres web_gis_db
psql -U postgres -d web_gis_db -c "CREATE EXTENSION IF NOT EXISTS postgis;"
```

### Bước 3: Cấu hình file môi trường `.env`

Tạo file `.env` ở thư mục gốc (`AquaWatch_DACN/.env`) hoặc trong `backend/.env` từ file mẫu `backend/.env.example`:

```powershell
copy backend\.env.example .env
```

Mở `.env` và sửa lại mật khẩu PostgreSQL (`postgres:<MAT_KHAU_CUA_BAN>`) cho đúng với máy của bạn:

```env
DATABASE_URL=postgresql+psycopg2://postgres:123456@127.0.0.1:5432/web_gis_db
SECRET_KEY=aquawatch-hcmc-secret-key-change-me
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=480
BACKEND_CORS_ORIGINS=["http://localhost:5173","http://localhost:8000","http://127.0.0.1:8000"]
UPLOAD_DIR=uploads
MAX_UPLOAD_SIZE=10485760
DEBUG=True
```

### Bước 4: Cài đặt Backend (Python Virtual Environment)

Mở PowerShell tại thư mục gốc `AquaWatch_DACN`:

```powershell
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install --upgrade pip
pip install -r requirements.txt
cd ..
```

### Bước 5: Khởi tạo bảng & Nạp dữ liệu mẫu vào Database

Vẫn kích hoạt `venv` ở thư mục gốc `AquaWatch_DACN`, chạy lệnh:

```powershell
.\backend\venv\Scripts\python.exe init_db.py
```

Script `init_db.py` sẽ tự động:
1. Chạy `database/01_create_postgis_tables.sql` (tạo toàn bộ bảng và hàm PostGIS).
2. Chạy `database/02_sample_data.sql` (nạp dữ liệu mẫu cơ bản và tài khoản người dùng).
3. Nạp ranh giới hành chính thật TP.HCM từ `database/boundaries/`.

*(Tùy chọn — Nạp thêm dữ liệu phong phú 2020–2026 nếu muốn đầy đủ dữ liệu demo nhiều năm)*:

```powershell
.\backend\venv\Scripts\python.exe backend\seed_data_rich.py
```

### Bước 6: Cài đặt & Build Frontend

Mở PowerShell tại thư mục gốc `AquaWatch_DACN`:

```powershell
cd frontend
npm install
npm run build
cd ..
```

> Sau khi `npm run build`, thư mục `frontend/dist/` sẽ được tạo ra để Backend FastAPI phục vụ trực tiếp trên **cùng 1 cổng duy nhất `http://localhost:8000`**.

---

## 4. Hướng dẫn chạy nhanh bằng file `start.bat`

Sau khi hoàn tất cài đặt ở Mục 3, từ những lần sau bạn **chỉ cần double-click file `start.bat`** tại thư mục gốc `AquaWatch_DACN\` (hoặc chạy `.\start.bat` trong terminal).

### File `start.bat` làm những gì?
1. **Tự giải phóng cổng `8000`:** Kiểm tra nếu có tiến trình cũ đang chiếm port `8000` thì tự động tắt (`taskkill`) để tránh lỗi xung đột port.
2. **Tự nhận diện Python `venv`:** Ưu tiên dùng `backend\venv\Scripts\python.exe` (nếu chưa có sẽ fallback về `python` hệ thống).
3. **Tự động build Frontend nếu thiếu:** Nếu chưa có `frontend\dist\index.html`, script sẽ tự vào `frontend/` chạy `npm run build`.
4. **Tự động mở trình duyệt** tại `http://localhost:8000`.
5. **Khởi chạy server FastAPI (`uvicorn`)** phục vụ đồng thời cả Web App và API Docs.

### Đường dẫn truy cập khi server đang chạy
- **Giao diện Web GIS:** http://localhost:8000
- **Tài liệu API (Swagger UI):** http://localhost:8000/docs

*(Nếu muốn chạy chế độ lập trình Frontend Hot-Reload riêng: mở thêm 1 terminal vào `frontend/` chạy `npm run dev` và truy cập `http://localhost:5173`).*

---

## 5. Tài khoản Demo mặc định

Trên trang **Đăng nhập** (`/dang-nhap`), bạn có thể dùng các nút **Đăng nhập nhanh** hoặc nhập thủ công:

| Vai trò | Tên đăng nhập | Mật khẩu | Quyền hạn chính |
| :--- | :--- | :--- | :--- |
| **Quản trị viên (`admin`)** | `admin` | `admin123` | Toàn quyền Dashboard, CRUD dữ liệu, duyệt/xem thông báo, xuất báo cáo, quản lý người dùng |
| **Cán bộ kiểm tra (`inspector`)** | `inspector` | `inspector123` | Tác nghiệp thực địa, nhập quan trắc đối soát QCVN, kiểm duyệt phản ánh cộng đồng, xuất báo cáo |
| **Người dân (`citizen`)** | `citizen` | `citizen123` | Xem bản đồ GIS, chuỗi thời gian NDWI, gửi phản ánh kèm GPS & ảnh hiện trường, theo dõi trạng thái xử lý |

---

## 6. Xử lý lỗi thường gặp khi cài trên máy mới

- **Lỗi kết nối PostgreSQL / sai mật khẩu:** Kiểm tra lại `DATABASE_URL` trong file `.env` (đúng user, password, port `5432` và tên DB `web_gis_db`).
- **Lỗi `extension "postgis" is not available`:** Cần cài thêm **PostGIS** qua *Application Stack Builder* của PostgreSQL, sau đó chạy lại `CREATE EXTENSION postgis;`.
- **Trình duyệt hiển thị giao diện cũ sau khi pull code mới:** Chạy lại `cd frontend && npm run build`, khởi động lại `start.bat` và nhấn `Ctrl + F5` trên trình duyệt.
- **Lỗi cổng 8000 bị chiếm:** Chạy trực tiếp `start.bat` — script sẽ tự dọn tiến trình đang giữ port `8000`.

---

## 7. Cấu trúc thư mục chính

```text
AquaWatch_DACN/
├── backend/                # FastAPI, SQLAlchemy/GeoAlchemy2, QCVN & ReportLab services
├── frontend/               # React 18 + Vite + Leaflet + Chart.js
├── database/               # SQL tạo bảng PostGIS, dữ liệu mẫu & shapefile ranh giới TP.HCM
├── scripts/                # Script xử lý dữ liệu GEE NDWI
├── init_db.py              # Script khởi tạo database tự động
├── start.bat               # Script khởi chạy nhanh toàn hệ thống trên Windows
└── README.md               # Tài liệu hướng dẫn này
```

---

## 8. Liên hệ

- **Sinh viên thực hiện:** Nguyễn Hồng Tuyết Nhi
- **MSSV:** 1250080128
- **Lớp:** 12_ĐH_THMT (Khóa 2022 – 2026)
- **Đơn vị:** Trường Đại học Tài nguyên và Môi trường TP. Hồ Chí Minh
- **Repository:** https://github.com/quanduc659-dotcom/AquaWatch_DACN
