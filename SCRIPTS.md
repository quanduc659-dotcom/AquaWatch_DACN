# Scripts tiện ích

## 1. Khởi động nhanh hệ thống

### Linux/Mac
```bash
./start.sh
```

### Windows
```bash
start.bat
```

## 2. Khởi tạo database

```bash
python init_db.py
```

## 3. Test kết nối

```bash
python test_connection.py
```

## 4. Backup database

### Linux/Mac
```bash
./backup_db.sh
```

### Windows
```bash
backup_db.bat
```

## 5. Restore database

```bash
python restore_db.py backup_20240101.sql
```

## 6. Tạo user mới

```bash
python create_user.py username password ho_ten email vai_tro
```

## 7. Import dữ liệu GeoJSON

```bash
python import_geojson.py path/to/file.geojson table_name
```

## 8. Export dữ liệu GeoJSON

```bash
python export_geojson.py table_name output.geojson
```

## 9. Tính toán thống kê

```bash
python calculate_stats.py year
```

## 10. Tạo báo cáo

```bash
python generate_report.py diem_xa_thai_id tu_ngay den_ngay loai_bao_cao
```

## 11. Phân tích vùng đệm

```bash
python analyze_buffer.py diem_xa_thai_id ban_kinh_m
```

## 12. Đối chiếu QCVN

```bash
python check_qcvn.py diem_xa_thai_id chi_so gia_tri_do luong_tiep_nhan luong_thai
```

## 13. Xóa dữ liệu cũ

```bash
python cleanup_data.py --older-than 90
```

## 14. Tối ưu database

```bash
python optimize_db.py
```

## 15. Kiểm tra sức khỏe hệ thống

```bash
python health_check.py
```
