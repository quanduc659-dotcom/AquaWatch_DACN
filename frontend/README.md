# Web GIS Frontend - Quản lý Điểm Xả Thải Môi trường TP.HCM

## Cài đặt

```bash
# Cài đặt dependencies
npm install

# Chạy development server
npm run dev

# Build production
npm run build

# Preview production build
npm run preview
```

## Dependencies chính

- **React 18** - UI framework
- **React Router** - Routing
- **React Leaflet** - Bản đồ tương tác
- **Chart.js** - Biểu đồ
- **Axios** - HTTP client
- **Tailwind CSS** - Styling
- **Heroicons** - Icons

## Cấu trúc thư mục

```
frontend/
├── src/
│   ├── components/
│   │   ├── MainMap.jsx          # Component bản đồ chính
│   │   ├── TimeSlider.jsx       # Component thanh trượt thời gian
│   │   ├── AdminDashboard.jsx   # Component dashboard quản trị
│   │   ├── CitizenPortal.jsx    # Component cổng phản ánh
│   │   └── Layout.jsx           # Component layout chung
│   ├── App.jsx                  # App chính với routing
│   ├── main.jsx                 # Entry point
│   └── index.css                # Tailwind CSS
├── public/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

## Components

### MainMap.jsx
- Hiển thị bản đồ Leaflet
- Lớp nền OpenStreetMap
- Ranh giới quận/huyện (GeoJSON)
- Mạng lưới sông rạch (GeoJSON)
- Marker điểm xả thải với màu theo trạng thái
- Popup thông tin chi tiết

### TimeSlider.jsx
- Thanh trượt năm (2020-2026)
- Thanh trượt tháng (1-12)
- Hiển thị dữ liệu NDWI Sentinel-2
- Mật độ ô nhiễm theo thời gian
- Chú thích màu NDWI

### AdminDashboard.jsx
- KPI cards (tổng quan)
- Biểu đồ xu hướng ô nhiễm 6 năm
- Biểu đồ Top 10 cơ sở nguy cơ cao
- Biểu đồ phân bố trạng thái (Doughnut)
- Thống kê chi tiết các chỉ số

### CitizenPortal.jsx
- Mobile-first UI
- Nút "Lấy vị trí GPS hiện tại"
- Bản đồ chọn vị trí
- Form nhập thông tin phản ánh
- Upload ảnh hiện trường
- Gửi phản ánh

## Tông màu thiết kế

- **Xanh dương (#0284c7)**: Thủy văn, sông rạch, API/GIS
- **Xanh lá cây (#16a34a)**: Môi trường sinh thái, ĐẠT chuẩn
- **Nâu (#b45309)**: Đất đai, địa hình, khung điều hướng
- **Vàng (#eab308)**: Cảnh báo (CANH_BAO)
- **Đỏ (#dc2626)**: Vi phạm (VI_PHAM)

## API Endpoints sử dụng

- `GET /api/diem-xa-thai/geojson` - Lấy GeoJSON điểm xả thải
- `GET /api/song-rach/geojson` - Lấy GeoJSON sông rạch
- `GET /api/quan-huyen` - Lấy danh sách quận/huyện
- `GET /api/quan-huyen/{ma}/geojson` - Lấy GeoJSON quận/huyện
- `GET /api/ndwi?nam={nam}&thang={thang}` - Lấy dữ liệu NDWI
- `GET /api/gis/bao-cao/thong-ke?nam={nam}` - Lấy thống kê
- `POST /api/phan-anh` - Gửi phản ánh
- `POST /api/gis/upload/anh` - Upload ảnh

## Cách chạy

1. Cài đặt dependencies: `npm install`
2. Chạy dev server: `npm run dev`
3. Truy cập: `http://localhost:5173`

## Lưu ý

- Backend API chạy ở port 8000
- Frontend chạy ở port 5173
- Vite proxy cấu hình để forward requests đến backend
- Cần đảm bảo backend đang chạy trước khi sử dụng frontend
