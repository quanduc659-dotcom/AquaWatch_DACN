# Hướng Dẫn Khởi Động Dự Án Web GIS (AquaWatch HCMC)

Hệ thống được thiết kế theo kiến trúc hiện đại, có thể chạy theo **2 cách**:

---

## 🚀 Cách 1: Chạy 1 Lệnh Duy Nhất (Khuyên Dùng)

FastAPI Backend sẽ tự động phục vụ cả giao diện Web React (SPA) và các API RESTful trên cùng một cổng `8000`.

### Trên PowerShell hoặc CMD:
```powershell
cd d:\DACN\backend
.\venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Hoặc nhấp đúp trực tiếp vào file:
```text
d:\DACN\start.bat
```

👉 **Mở trình duyệt truy cập:**
* **Giao diện Web GIS:** [http://localhost:8000](http://localhost:8000)
* **Tài liệu API (Swagger UI):** [http://localhost:8000/docs](http://localhost:8000/docs)
* **Tài liệu API (ReDoc):** [http://localhost:8000/redoc](http://localhost:8000/redoc)

---

## 💻 Cách 2: Chạy Tách Biệt Khi Đang Phát Triển (Hot-Reload Cả 2 Phía)

Mở **2 cửa sổ Terminal**:

### Terminal 1 - Backend (FastAPI):
```powershell
cd d:\DACN\backend
.\venv\Scripts\activate
uvicorn app.main:app --reload --port 8000
```

### Terminal 2 - Frontend (React.js + Vite):
```powershell
cd d:\DACN\frontend
npm run dev
```

👉 **Địa chỉ truy cập khi dev:**
* Frontend Dev Server: [http://localhost:5173](http://localhost:5173)
* Backend API Server: [http://localhost:8000](http://localhost:8000)

---

## 🔑 Tài Khoản Đăng Nhập

Hệ thống có sẵn **3 nút đăng nhập nhanh 1-Click** trên màn hình Đăng nhập:

| Vai trò | Username | Password | Quyền hạn |
| :--- | :--- | :--- | :--- |
| **Quản trị viên (Admin)** | `admin` | `admin123` | Toàn quyền quản trị hệ thống, Dashboard, người dùng, xuất nhập GIS |
| **Cán bộ kiểm tra (Staff)** | `inspector` | `inspector123` | Bàn tác nghiệp thực địa, nhập mẫu quan trắc, xử lý phản ánh, Buffer |
| **Người dân (Citizen)** | `citizen` | `citizen123` | Bắt GPS gửi phản ánh hiện trường kèm ảnh, tra cứu tiến độ |
| **Khách vãng lai** | *(Không cần)* | — | Tra cứu bản đồ GIS, xem NDWI viễn thám, tra cứu QCVN |

---

## 🛠️ Biên Dịch Lại Giao Diện Khi Sửa Đổi Code Frontend

Khi bạn chỉnh sửa mã nguồn trong `frontend/src`, chạy lệnh này để cập nhật bản build:
```powershell
cd d:\DACN\frontend
npm run build
```
*(Bản build sẽ được tạo vào thư mục `frontend/dist` và được Backend tự động phục vụ ngay lập tức)*.
