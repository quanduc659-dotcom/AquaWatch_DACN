# Test Cases cho Hệ thống Web GIS

## Kịch bản 1: Thao tác bản đồ & popup truy vấn thuộc tính

### Mục tiêu
Kiểm thử khả năng hiển thị bản đồ, các lớp dữ liệu và truy vấn thuộc tính từ popup.

### Các bước thực hiện

1. **Mở ứng dụng**
   - Truy cập `http://localhost:5173`
   - Xác nhận trang tải thành công

2. **Kiểm tra bản đồ**
   - Xác nhận bản đồ Leaflet hiển thị
   - Kiểm tra lớp nền OpenStreetMap
   - Kiểm tra ranh giới quận/huyện hiển thị (màu nâu)
   - Kiểm tra mạng lưới sông rạch hiển thị (màu xanh dương)

3. **Kiểm tra marker điểm xả thải**
   - Xác nhận các marker hiển thị với màu theo trạng thái
   - Xanh lá: Đạt chuẩn
   - Vàng: Cảnh báo
   - Đỏ: Vi phạm

4. **Test popup thuộc tính**
   - Click vào một marker điểm xả thải
   - Xác nhận popup hiển thị:
     - Tên điểm xả thải
     - Mã điểm
     - Loại xả thải
     - Địa chỉ
     - QCVN áp dụng
     - Trạng thái
   - Click nút "Xem chi tiết" để xem chi tiết

5. **Test popup quận/huyện**
   - Click vào ranh giới quận/huyện
   - Xác nhận popup hiển thị tên và mã quận/huyện

6. **Test popup sông rạch**
   - Click vào sông rạch
   - Xác nhận popup hiển thị:
     - Tên sông
     - Loại sông
     - Độ dài

### Kết quả mong đợi
- Bản đồ hiển thị đầy đủ các lớp
- Marker hiển thị đúng màu theo trạng thái
- Popup hiển thị thông tin chính xác
- Không có lỗi console

---

## Kịch bản 2: Nhập chỉ số quan trắc vượt Cmax -> Kích hoạt cảnh báo đỏ & thông báo

### Mục tiêu
Kiểm thử khả năng đối chiếu QCVN và cảnh báo khi giá trị vượt Cmax.

### Các bước thực hiện

1. **Chuẩn bị dữ liệu test**
   - Chọn một điểm xả thải có QCVN áp dụng
   - Chuẩn bị giá trị chỉ số vượt Cmax (ví dụ COD = 200 mg/L)

2. **Gọi API đối chiếu QCVN**
   ```bash
   curl -X POST http://localhost:8000/api/gis/qcvn/doi-chieu \
     -H "Content-Type: application/json" \
     -d '{
       "diem_xa_thai_id": 1,
       "ngay_quan_trac": "2024-01-15",
       "chi_so": "cod",
       "gia_tri_do": 200.0,
       "luong_nguon_tiep_nhan": 1000.0,
       "luong_nguon_thai": 500.0
     }'
   ```

3. **Kiểm tra kết quả**
   - Xác nhận response trả về:
     - `c_max`: Giá trị Cmax tính toán
     - `kq`: Hệ số Kq
     - `kf`: Hệ số Kf
     - `trang_thai`: "VI_PHAM"

4. **Lưu quan trắc**
   ```bash
   curl -X POST http://localhost:8000/api/gis/qcvn/luu-quan-trac \
     -H "Content-Type: application/json" \
     -d '{
       "diem_xa_thai_id": 1,
       "ngay_quan_trac": "2024-01-15",
       "cod": 200.0,
       "bod5": 80.0,
       "ph": 7.0,
       "luong_thai_m3_ngay": 500.0
     }'
   ```

5. **Kiểm tra trên bản đồ**
   - Refresh trang bản đồ
   - Xác nhận marker của điểm xả thải chuyển sang màu đỏ
   - Xác nhận trạng thái hiển thị "VI_PHAM"

6. **Kiểm tra dashboard**
   - Vào trang Dashboard
   - Xác nhận số liệu vi phạm tăng lên
   - Xác nhận biểu đồ phản ánh đúng

### Kết quả mong đợi
- API trả về trạng thái "VI_PHAM"
- Marker trên bản đồ chuyển sang màu đỏ
- Dashboard cập nhật số liệu chính xác
- Thông báo cảnh báo hiển thị

---

## Kịch bản 3: Chạy phân tích bán kính vùng đệm sự cố 1000m

### Mục tiêu
Kiểm thử khả năng phân tích vùng đệm ảnh hưởng sự cố.

### Các bước thực hiện

1. **Chọn điểm xả thải**
   - Chọn một điểm xả thải trên bản đồ
   - Ghi nhớ ID của điểm xả thải

2. **Gọi API phân tích vùng đệm**
   ```bash
   curl -X POST http://localhost:8000/api/gis/vung-dem/phan-tich \
     -H "Content-Type: application/json" \
     -d '{
       "diem_xa_thai_id": 1,
       "ban_kinh_m": 1000.0
     }'
   ```

3. **Kiểm tra kết quả**
   - Xác nhận response trả về:
     - `vung_dem_geojson`: GeoJSON của vùng đệm
     - `danh_sach_nhay_cam`: Danh sách đối tượng nhạy cảm
     - `ban_kinh_m`: 1000.0

4. **Kiểm tra GeoJSON**
   - Xác nhận GeoJSON hợp lệ
   - Kiểm tra tọa độ trong vùng đệm
   - Xác nhận bán kính chính xác

5. **Kiểm tra đối tượng nhạy cảm**
   - Xác nhận danh sách bao gồm:
     - Khu dân cư
     - Sông rạch
     - Cơ sở y tế (nếu có)
   - Kiểm tra khoảng cách chính xác

6. **Đếm người dân trong vùng đệm**
   ```bash
   curl -X POST http://localhost:8000/api/gis/vung-dem/dem-nguoi-dan \
     -H "Content-Type: application/json" \
     -d '{
       "diem_xa_thai_id": 1,
       "ban_kinh_m": 1000.0
     }'
   ```

7. **Kiểm tra kết quả**
   - Xác nhận số quận/huyện bị ảnh hưởng
   - Xác nhận dân số ước tính

### Kết quả mong đợi
- API trả về GeoJSON vùng đệm hợp lệ
- Danh sách đối tượng nhạy cảm chính xác
- Khoảng cách tính toán chính xác
- Dân số ước tính hợp lý

---

## Test bổ sung

### Test 4: Xuất báo cáo Excel

```bash
curl -X POST http://localhost:8000/api/gis/bao-cao/excel \
  -H "Content-Type: application/json" \
  -d '{
    "diem_xa_thai_id": 1,
    "tu_ngay": "2024-01-01",
    "den_ngay": "2024-12-31",
    "loai_bao_cao": "excel"
  }'
```

### Test 5: Xuất biên bản PDF

```bash
curl -X POST http://localhost:8000/api/gis/bao-cao/pdf \
  -H "Content-Type: application/json" \
  -d '{
    "diem_xa_thai_id": 1,
    "tu_ngay": "2024-01-01",
    "den_ngay": "2024-12-31",
    "loai_bao_cao": "pdf"
  }'
```

### Test 6: Gửi phản ánh từ người dân

```bash
curl -X POST http://localhost:8000/api/phan-anh \
  -H "Content-Type: application/json" \
  -d '{
    "ten_nguoi_gui": "Nguyễn Văn A",
    "so_dien_thoai": "0901234567",
    "email": "nguyenvana@example.com",
    "dia_chi": "Quận 1, TP.HCM",
    "toa_do_lon": 106.7009,
    "toa_do_lat": 10.7769,
    "noi_dung": "Nước sông có mùi hôi nồng nặc",
    "loai_phan_anh": "nuoc_o_nhiem",
    "muc_do_uu_tien": "cao"
  }'
```

### Test 7: Upload ảnh

```bash
curl -X POST http://localhost:8000/api/gis/upload/anh \
  -F "file=@/path/to/image.jpg"
```

## Kiểm tra hiệu năng

### Test tải bản đồ
- Thời gian tải bản đồ < 3 giây
- Thời gian tải dữ liệu GeoJSON < 2 giây
- Marker hiển thị mượt mà

### Test API
- Thời gian phản hồi API < 500ms
- Thời gian phân tích vùng đệm < 2 giây
- Thời gian xuất báo cáo < 5 giây

## Kiểm tra bảo mật

- Xác thực JWT hoạt động đúng
- Phân quyền RBAC hoạt động đúng
- CORS được cấu hình đúng
- SQL injection được phòng chống
- XSS được phòng chống
