import sys
import os
import random
from datetime import datetime, timedelta

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__))))

from app.database import SessionLocal, engine
from app.models.models import CoSoXaThai, DiemXaThai, QuanTracMoiTruong, PhanAnhCongDong, NguoiDung
from geoalchemy2.functions import ST_SetSRID, ST_MakePoint
from sqlalchemy import text

def run_seed():
    db = SessionLocal()
    print("=== BẮT ĐẦU SEED DỮ LIỆU AQUAWATCH HCMC 2020-2026 ===")

    # Lấy tài khoản admin / inspector làm người xử lý phản ánh
    admin_user = db.query(NguoiDung).filter(NguoiDung.vai_tro == 'ROLE_ADMIN').first()
    inspector_user = db.query(NguoiDung).filter(NguoiDung.vai_tro == 'ROLE_INSPECTOR').first()
    citizen_user = db.query(NguoiDung).filter(NguoiDung.vai_tro == 'ROLE_CITIZEN').first()

    admin_id = admin_user.id if admin_user else 1
    inspector_id = inspector_user.id if inspector_user else admin_id
    citizen_id = citizen_user.id if citizen_user else admin_id

    # 1. DANH SÁCH 25 CƠ SỞ XẢ THẢI VÀ ĐIỂM XẢ MẪU THỰC TẾ TP.HCM
    # Format: (ten_co_so, ma_so_thue, loai_hinh_sx, giay_phep, cong_nghe_xu_ly, dia_chi, quan_huyen_id, lon, lat, trang_thai, ten_diem_xa, luu_luong_thiet_ke, luu_luong_tiep_nhan, nguon_tiep_nhan, qcvn)
    facilities_data = [
        # 1. KCN Tân Bình (Tân Bình - ID: 65)
        ("Công ty CP Sản xuất May Mặc Quốc Tế Tân Bình", "0301458921", "Dệt nhuộm & May mặc", "GP-2021/TNMT-HCM-01", "Hóa lý kết hợp sinh học hiếu khí Aerotank", "Lô II-3, Đường số 11, KCN Tân Bình, P. Tây Thạnh, Q. Tân Bình", 65, 106.6268, 10.8124, "hoat_dong", "Điểm xả KCN Tân Bình - Cống xả số 01", 1200.0, 0.045, "Kênh Tham Lương", "QCVN_40:2011"),
        
        # 2. KCX Linh Trung 1 (Thủ Đức - ID: 67)
        ("Công ty TNHH Linh Trung Electronics & Plating", "0302347890", "Mạ kim loại & Điện tử", "GP-2020/TNMT-HCM-05", "Trao đổi ion và kết tủa hóa học khử kim loại nặng", "Khu chế xuất Linh Trung 1, P. Linh Trung, TP. Thủ Đức", 67, 106.7725, 10.8652, "hoat_dong", "Cống xả nước thải công nghiệp KCX Linh Trung", 850.0, 0.030, "Suối Cái - Sông Đồng Nai", "QCVN_40:2011"),
        
        # 3. KCN Hiệp Phước (Nhà Bè - ID: 63)
        ("Nhà máy Chế biến Thủy hải sản Xuất khẩu Nam Phương", "0304561234", "Chế biến thủy sản đông lạnh", "GP-2022/TNMT-HCM-12", "Sinh học kỵ khí UASB kết hợp hiếu khí MBBR", "Khu công nghiệp Hiệp Phước, Xã Hiệp Phước, H. Nhà Bè", 63, 106.7534, 10.6385, "hoat_dong", "Điểm xả ven sông Soài Rạp KCN Hiệp Phước", 2500.0, 0.085, "Sông Soài Rạp", "QCVN_40:2011"),
        
        # 4. KCN Lê Minh Xuân (Bình Chánh - ID: 56)
        ("Công ty TNHH Hóa Chất Sơn & Mực In Á Châu", "0305678912", "Hóa chất & Sơn công nghiệp", "GP-2021/TNMT-HCM-18", "Keo tụ tạo bông, tuyển nổi DAF và than hoạt tính", "KCN Lê Minh Xuân, Xã Tân Nhựt, H. Bình Chánh", 56, 106.5245, 10.7321, "canh_bao", "Cửa xả nước thải phân khu Hóa chất Lê Minh Xuân", 900.0, 0.035, "Kênh Thầy Cô - Sông Chợ Đệm", "QCVN_40:2011"),
        
        # 5. KCN Tây Bắc Củ Chi (Củ Chi - ID: 60)
        ("Nhà máy Thuộc da & Chế biến Cao su Củ Chi", "0306789012", "Thuộc da & Cao su", "GP-2020/TNMT-HCM-23", "Oxy hóa nâng cao Fenton và bùn hoạt tính", "KCN Tây Bắc Củ Chi, Xã Tân An Hội, H. Củ Chi", 60, 106.4889, 10.9856, "canh_bao", "Cống xả phía Bắc KCN Tây Bắc Củ Chi", 1500.0, 0.055, "Kênh Thầy Cai", "QCVN_40:2011"),
        
        # 6. KCN Vĩnh Lộc (Bình Tân - ID: 57)
        ("Công ty CP Thực phẩm Đồ uống Sài Gòn Sun", "0307890123", "Chế biến thực phẩm & Đồ uống", "GP-2023/TNMT-HCM-03", "Hệ thống MBR xử lý sinh học màng lọc", "KCN Vĩnh Lộc, P. Bình Hưng Hòa B, Q. Bình Tân", 57, 106.5912, 10.8145, "hoat_dong", "Điểm xả KCN Vĩnh Lộc ra Rạch Nước Lên", 1800.0, 0.060, "Rạch Nước Lên", "QCVN_40:2011"),
        
        # 7. KCN Cát Lái (Thủ Đức - ID: 67)
        ("Tổng Kho & Trạm Xăng Dầu Hóa Chất Cát Lái", "0308901234", "Kho xăng dầu & Hóa chất", "GP-2022/TNMT-HCM-08", "Tách dầu trọng lực CPI và hấp phụ than hoạt tính", "KCN Cát Lái Cụm 2, P. Thạnh Mỹ Lợi, TP. Thủ Đức", 67, 106.7865, 10.7589, "hoat_dong", "Họng xả ngầm sông Đồng Nai - Cát Lái", 600.0, 0.020, "Sông Đồng Nai", "QCVN_40:2011"),
        
        # 8. Quận 12 (Tham Lương - ID: 49)
        ("Xí nghiệp Nhuộm và In Hoa Vải Sài Gòn Tex", "0309012345", "Dệt nhuộm vải công nghiệp", "GP-2020/TNMT-HCM-14", "Khử màu hóa lý kết hợp sinh học hiếu khí", "Đường Tô Ký, P. Tân Chánh Hiệp, Quận 12", 49, 106.6189, 10.8523, "dinh_chi", "Điểm xả nhánh rạch Kênh Tham Lương Q12", 750.0, 0.025, "Kênh Tham Lương", "QCVN_40:2011"),
        
        # 9. Quận 8 (Kênh Đôi - ID: 55)
        ("Nhà máy Chế biến Thức ăn Gia súc Thủy sản Phía Nam", "0310123456", "Sản xuất thức ăn chăn nuôi", "GP-2021/TNMT-HCM-09", "Lắng hóa lý và lọc sinh học nhỏ giọt", "Đường Bến Bình Đông, Phường 14, Quận 8", 55, 106.6489, 10.7385, "canh_bao", "Cửa xả trực diện Kênh Đôi - Phường 14", 1100.0, 0.040, "Kênh Đôi", "QCVN_40:2011"),
        
        # 10. Bình Thạnh (Thanh Đa / Bến Cát - ID: 58)
        ("Công ty CP Dược Phẩm & Sinh Học Y Tế Bình Thạnh", "0311234567", "Dược phẩm & Mỹ phẩm", "GP-2022/TNMT-HCM-27", "Xử lý sinh học màng hiếu khí kết hợp khử trùng UV", "Đường Nơ Trang Long, Phường 13, Q. Bình Thạnh", 58, 106.7012, 10.8245, "hoat_dong", "Điểm xả Rạch Lăng ra Sông Sài Gòn", 450.0, 0.015, "Sông Sài Gòn", "QCVN_40:2011"),

        # 11. Hóc Môn (ID: 62)
        ("Cơ sở Giết mổ Gia súc Tập trung Xuân Thới Sơn", "0312345678", "Giết mổ gia súc quy mô lớn", "GP-2023/TNMT-HCM-15", "Hầm Biogas kỵ khí phủ bạt HDPE và hồ hiếu khí", "Xã Xuân Thới Sơn, Huyện Hóc Môn", 62, 106.5689, 10.8795, "canh_bao", "Điểm xả Kênh An Hạ - Hóc Môn", 2200.0, 0.075, "Kênh An Hạ", "QCVN_40:2011"),

        # 12. Gò Vấp (Bến Cát - ID: 61)
        ("Nhà máy Sản xuất Bao bì Giấy & Carton Thăng Long", "0313456789", "Sản xuất giấy & Bao bì carton", "GP-2021/TNMT-HCM-31", "Tuyển nổi siêu nông DAF thu hồi xơ sợi và Aerotank", "Đường Dương Quảng Hàm, Phường 5, Q. Gò Vấp", 61, 106.6892, 10.8412, "hoat_dong", "Cống xả Rạch Bến Cát - Gò Vấp", 1350.0, 0.048, "Rạch Bến Cát", "QCVN_40:2011"),

        # 13. Quận 7 (Tân Thuận - ID: 54)
        ("Công ty TNHH Thuộc Da Tân Thuận Đạt", "0314567890", "Thuộc da công nghiệp", "GP-2020/TNMT-HCM-40", "Kết tủa Crom, keo tụ tạo bông và sinh học", "Khu chế xuất Tân Thuận, P. Tân Thuận Đông, Quận 7", 54, 106.7345, 10.7654, "dinh_chi", "Họng xả trạm xử lý nước thải KCX Tân Thuận", 1600.0, 0.052, "Sông Sài Gòn", "QCVN_40:2011"),

        # 14. Quận 6 (Kênh Lò Gốm - ID: 53)
        ("Hợp tác xã Mạ kẽm Nhúng nóng & Đúc đồng Bình Tiên", "0315678901", "Gia công kim loại & Xi mạ", "GP-2021/TNMT-HCM-22", "Trung hòa axit và bể lắng hóa lý nhiều cấp", "Đường Hậu Giang, Phường 11, Quận 6", 53, 106.6345, 10.7512, "canh_bao", "Cửa xả cống hộp Kênh Lò Gốm", 400.0, 0.012, "Kênh Lò Gốm", "QCVN_40:2011"),

        # 15. TP. Thủ Đức (Khu Công nghệ cao - ID: 67)
        ("Nhà máy Bán dẫn & Vi mạch Sài Gòn Tech SHTP", "0316789012", "Chế tạo linh kiện bán dẫn", "GP-2024/TNMT-HCM-01", "Hệ thống RO nhiều cấp, tái tuần hoàn và xử lý Fluoride", "Khu Công Nghệ Cao, P. Long Thạnh Mỹ, TP. Thủ Đức", 67, 106.7995, 10.8542, "hoat_dong", "Trạm xả trung tâm SHTP ra Rạch Trau Trảu", 3000.0, 0.100, "Rạch Trau Trảu", "QCVN_40:2011"),

        # 16. Tân Phú (Kênh Hiệp Tân - ID: 66)
        ("Xưởng Tẩy Nhuộm & Xơ Sợi Tân Phú Hưng", "0317890123", "Dệt may & Nhuộm sợi", "GP-2020/TNMT-HCM-19", "Oxy hóa bằng Ozone và lọc màng áp lực", "Đường Thoại Ngọc Hầu, P. Phú Thạnh, Q. Tân Phú", 66, 106.6312, 10.7785, "hoat_dong", "Điểm xả ngầm Kênh Tân Hóa - Lò Gốm", 800.0, 0.028, "Kênh Tân Hóa", "QCVN_40:2011"),

        # 17. Bình Chánh (Cụm Công nghiệp Tân Túc - ID: 56)
        ("Nhà máy Sản xuất Nhựa & Tái chế Polymer Nam Sài Gòn", "0318901234", "Tái chế nhựa & Cao su", "GP-2022/TNMT-HCM-35", "Lắng rửa bột nhựa, xử lý mùi tháp hấp phụ carbon", "Đường Nguyễn Hữu Trí, TT. Tân Túc, H. Bình Chánh", 56, 106.5612, 10.6945, "canh_bao", "Điểm xả Kênh Cầu Xáng - Bình Chánh", 950.0, 0.032, "Kênh Cầu Xáng", "QCVN_40:2011"),

        # 18. Quận 4 (Cảng Sài Gòn - ID: 51)
        ("Trạm Dịch vụ Hàng hải & Xử lý Nước dằn tàu Cảng Quận 4", "0319012345", "Dịch vụ cảng biển & Tàu biển", "GP-2023/TNMT-HCM-11", "Phân ly dầu nước OWS kết hợp bể lọc đa lớp", "Đường Nguyễn Tất Thành, Phường 18, Quận 4", 51, 106.7112, 10.7589, "hoat_dong", "Họng xả Cảng Khánh Hội ra Kênh Tẻ", 500.0, 0.018, "Kênh Tẻ", "QCVN_40:2011"),

        # 19. Củ Chi (Xã Phú Hòa Đông - ID: 60)
        ("Nhà máy Chế biến Tinh bột Mì & Thức ăn Gia súc Củ Chi", "0320123456", "Chế biến nông sản & Tinh bột", "GP-2021/TNMT-HCM-45", "Bể kỵ khí UASB thể tích lớn và hồ sinh học hoàn thiện", "Tỉnh lộ 15, Xã Phú Hòa Đông, H. Củ Chi", 60, 106.5789, 11.0212, "hoat_dong", "Điểm xả Sông Lu - Củ Chi", 2800.0, 0.090, "Sông Lu", "QCVN_40:2011"),

        # 20. Quận 1 (Khu vực trung tâm thương mại - ID: 46)
        ("Trạm Xử lý Nước thải Tập trung TTTM & Khách sạn Sài Gòn Center", "0321234567", "Nước thải sinh hoạt & Thương mại", "GP-2022/TNMT-HCM-02", "Công nghệ MBR màng lọc siêu mịn vi sinh", "Đường Lê Duẩn, P. Bến Nghé, Quận 1", 46, 106.7025, 10.7795, "hoat_dong", "Điểm xả cống chính đại lộ Võ Văn Kiệt", 1200.0, 0.040, "Kênh Bến Nghé", "QCVN_14:2008"),

        # 21. Quận 3 (Bệnh viện & Y tế - ID: 50)
        ("Trạm Xử lý Nước thải Y tế Bệnh viện Đa khoa Sài Gòn 3", "0322345678", "Y tế & Dược phẩm phòng khám", "GP-2023/TNMT-HCM-06", "Khử trùng Clo dioxide kết hợp bể lọc than hoạt tính sinh học", "Đường Cách Mạng Tháng 8, Phường 11, Quận 3", 50, 106.6789, 10.7812, "hoat_dong", "Cửa xả Kênh Nhiêu Lộc - Thị Nghè đoạn Q3", 350.0, 0.012, "Kênh Nhiêu Lộc", "QCVN_14:2008"),

        # 22. Quận 10 (Sản xuất bia nước giải khát - ID: 47)
        ("Nhà máy Nước giải khát & Nước đóng chai Miền Đông", "0323456789", "Sản xuất đồ uống không cồn", "GP-2021/TNMT-HCM-50", "Xử lý sinh học kỵ khí có thu hồi khí biogas và lắng ly tâm", "Đường Tô Hiến Thành, Phường 14, Quận 10", 47, 106.6623, 10.7745, "hoat_dong", "Họng xả cống cấp 1 Kênh Lò Gốm", 1400.0, 0.045, "Kênh Lò Gốm", "QCVN_40:2011"),

        # 23. Phú Nhuận (In ấn & Bao bì - ID: 64)
        ("Xí nghiệp In ấn Bản đồ & Bao bì Cao cấp Phú Nhuận", "0324567890", "In offset & Chế bản hóa chất", "GP-2022/TNMT-HCM-16", "Keo tụ điện hóa và màng lọc thẩm thấu", "Đường Phan Xích Long, Phường 2, Q. Phú Nhuận", 64, 106.6912, 10.7985, "hoat_dong", "Điểm xả Kênh Nhiêu Lộc cầu Hoàng Hoa Thám", 280.0, 0.009, "Kênh Nhiêu Lộc", "QCVN_40:2011"),

        # 24. Cần Giờ (Chế biến Thủy hải sản Rừng Sác - ID: 59)
        ("Hợp tác xã Chế biến Nước mắm & Thủy hải sản Cần Giờ", "0325678901", "Chế biến thủy hải sản & Nước mắm", "GP-2023/TNMT-HCM-29", "Lắng gạn đạm, sục khí cưỡng bức và đầm lầy nhân tạo", "Đường Duyên Hải, TT. Cần Thạnh, H. Cần Giờ", 59, 106.9625, 10.4124, "hoat_dong", "Họng xả Rạch Lá - Biển Cần Giờ", 650.0, 0.022, "Vịnh Gành Rái", "QCVN_40:2011"),

        # 25. Nhà Bè (Tổng kho hóa chất Phước Lộc - ID: 63)
        ("Công ty CP Hóa chất Tẩy rửa & Tẩy nhuộm Phước Lộc", "0326789012", "Hóa chất công nghiệp & Tẩy rửa", "GP-2020/TNMT-HCM-08", "Xử lý nâng cao bằng Fenton oxy hóa và lọc than", "Xã Phước Lộc, Huyện Nhà Bè", 63, 106.7089, 10.6895, "canh_bao", "Điểm xả Rạch Mương Chuối - Nhà Bè", 1100.0, 0.038, "Rạch Mương Chuối", "QCVN_40:2011"),
    ]

    inserted_coso_ids = []
    inserted_diemxa_ids = []

    for item in facilities_data:
        ten_cs, mst, loai_hinh, gp, cong_nghe, dia_chi, qh_id, lon, lat, tt, ten_dx, f_tk, q_tn, nguon_tn, qcvn = item
        
        # Check if already exists by MST or name
        exist_cs = db.query(CoSoXaThai).filter(CoSoXaThai.ten_co_so == ten_cs).first()
        if not exist_cs:
            cs = CoSoXaThai(
                ten_co_so=ten_cs,
                ma_so_thue=mst,
                loai_hinh_sx=loai_hinh,
                giay_phep=gp,
                cong_nghe_xu_ly=cong_nghe,
                dia_chi=dia_chi,
                quan_huyen_id=qh_id,
                geom=f'SRID=4326;POINT({lon} {lat})',
                trang_thai=tt
            )
            db.add(cs)
            db.flush()
            cs_id = cs.id
        else:
            cs_id = exist_cs.id
        inserted_coso_ids.append(cs_id)

        # Thêm điểm xả tương ứng
        exist_dx = db.query(DiemXaThai).filter(DiemXaThai.ten_diem_xa == ten_dx).first()
        if not exist_dx:
            dx = DiemXaThai(
                ma_co_so=cs_id,
                ten_diem_xa=ten_dx,
                luu_luong_thiet_ke=f_tk,
                luu_luong_tiep_nhan=q_tn,
                nguon_tiep_nhan=nguon_tn,
                qcvn_ap_dung=qcvn,
                geom=f'SRID=4326;POINT({lon} {lat})',
                trang_thai=tt
            )
            db.add(dx)
            db.flush()
            dx_id = dx.id
        else:
            dx_id = exist_dx.id
        inserted_diemxa_ids.append(dx_id)

    db.commit()
    print(f"-> Đã nạp thành công {len(inserted_coso_ids)} cơ sở xả thải và {len(inserted_diemxa_ids)} điểm xả thải.")

    # 2. CHUỖI QUAN TRẮC LỊCH SỬ 2020-2026 CHO TẤT CẢ CÁC ĐIỂM XẢ THẢI
    # Lấy toàn bộ điểm xả thải trong DB
    all_diem_xa = db.query(DiemXaThai).all()
    print(f"Tổng số điểm xả thải hiện có trong hệ thống: {len(all_diem_xa)}")

    # Tạo quan trắc theo quý từ Q1/2020 đến Q4/2026 (28 quý)
    quarter_dates = []
    for y in range(2020, 2027):
        quarter_dates.append(datetime(y, 1, 15, 8, 30))
        quarter_dates.append(datetime(y, 4, 15, 9, 15))
        quarter_dates.append(datetime(y, 7, 20, 14, 0))
        quarter_dates.append(datetime(y, 10, 25, 10, 45))

    total_quantrac_added = 0

    # Phân bổ trạng thái: 55% DAT, 25% CANH_BAO, 20% VI_PHAM
    # Giai đoạn 2020-2022 vi phạm nhiều hơn, 2023-2026 cải thiện dần
    for dx in all_diem_xa:
        # Kiểm tra xem điểm này đã có bao nhiêu bản ghi
        existing_qt_count = db.query(QuanTracMoiTruong).filter(QuanTracMoiTruong.diem_xa_id == dx.id).count()
        if existing_qt_count >= 15:
            continue

        for dt in quarter_dates:
            nam = dt.year
            # Xác suất vi phạm cao hơn ở các năm trước
            if nam in [2020, 2021, 2022]:
                weights = [0.45, 0.25, 0.30]  # DAT, CANH_BAO, VI_PHAM
            else:
                weights = [0.65, 0.25, 0.10]

            trang_thai = random.choices(['DAT', 'CANH_BAO', 'VI_PHAM'], weights=weights)[0]

            if trang_thai == 'DAT':
                ph = round(random.uniform(6.5, 7.8), 2)
                bod5 = round(random.uniform(15.0, 42.0), 2)      # QCVN cột B: <= 50
                cod = round(random.uniform(40.0, 120.0), 2)       # QCVN cột B: <= 150
                tss = round(random.uniform(25.0, 78.0), 2)        # QCVN cột B: <= 100
                nh4 = round(random.uniform(1.2, 7.8), 2)          # QCVN cột B: <= 10
                ghi_chu = "Đạt tiêu chuẩn xả thải theo QCVN 40:2011/BTNMT Cột B"
            elif trang_thai == 'CANH_BAO':
                ph = round(random.choice([random.uniform(5.8, 6.2), random.uniform(8.4, 8.8)]), 2)
                bod5 = round(random.uniform(43.0, 49.5), 2)     # Tiệm cận 50
                cod = round(random.uniform(130.0, 148.5), 2)     # Tiệm cận 150
                tss = round(random.uniform(85.0, 98.0), 2)       # Tiệm cận 100
                nh4 = round(random.uniform(8.2, 9.8), 2)         # Tiệm cận 10
                ghi_chu = "Cảnh báo: Chỉ số tiệm cận ngưỡng quy chuẩn cho phép. Cần kiểm tra quy trình lắng lọc."
            else:  # VI_PHAM
                ph = round(random.choice([random.uniform(4.5, 5.3), random.uniform(9.3, 10.5)]), 2)
                bod5 = round(random.uniform(55.0, 110.0), 2)     # Vượt > 50
                cod = round(random.uniform(165.0, 320.0), 2)     # Vượt > 150
                tss = round(random.uniform(115.0, 210.0), 2)     # Vượt > 100
                nh4 = round(random.uniform(11.5, 25.0), 2)       # Vượt > 10
                ghi_chu = "VI PHẠM: BOD5/COD và NH4+ vượt ngưỡng QCVN cột B nghiêm trọng. Đã lập biên bản cảnh báo vi phạm hành chính."

            qt = QuanTracMoiTruong(
                diem_xa_id=dx.id,
                thoi_gian_do=dt,
                ph=ph,
                bod5=bod5,
                cod=cod,
                tss=tss,
                nh4_plus=nh4,
                trang_thai_qcvn=trang_thai,
                ghi_chu=ghi_chu
            )
            db.add(qt)
            total_quantrac_added += 1

    db.commit()
    print(f"-> Đã nạp thành công {total_quantrac_added} bản ghi quan trắc chuỗi thời gian 2020-2026.")

    # 3. DỮ LIỆU PHẢN ÁNH CỘNG ĐỒNG GIẢ LẬP SÁT THỰC TẾ (10 SỰ CỐ MÔI TRƯỜNG KÊNH RẠCH TP.HCM)
    feedbacks_data = [
        ("Nguyễn Văn Hùng", "0908123456", "Cầu Bến Cát, P. Thạnh Xuân, Quận 12", "Phát hiện nước Kênh Tham Lương đoạn qua cầu có màu đen kịt, sủi bọt khí trắng xóa và bốc mùi hôi nồng nặc khó thở vào rạng sáng 3h sáng.", "xa_thai_trai_phep", "khan_cap", "tiep_nhan", 106.6712, 10.8523, datetime(2026, 11, 15, 6, 30), None, None, None),
        
        ("Trần Thị Mai Loan", "0912345678", "Đường Bến Bình Đông, Phường 14, Quận 8", "Nhiều xác cá rô phi và cá trê chết nổi trắng dạt vào ven bờ Kênh Đôi, kèm theo váng dầu mỡ loang lổ trên mặt nước kéo dài gần 500m.", "ca_chet_hang_loat", "cao", "xu_ly", 106.6512, 10.7412, datetime(2026, 11, 10, 8, 15), inspector_id, "Tổ kiểm tra đã đến đo mẫu nước hiện trường, ghi nhận DO giảm mạnh và nồng độ Amoni tăng cao. Đang truy tìm nguồn xả từ các cơ sở gần đó.", datetime(2026, 11, 10, 14, 0)),
        
        ("Lê Hoàng Quân", "0987654321", "Bán đảo Thanh Đa, Phường 28, Q. Bình Thạnh", "Dòng nước sông Sài Gòn đoạn nhánh phụ Thanh Đa có màu đỏ tía bất thường, nghi ngờ xả lén nước thải dệt nhuộm chưa qua xử lý triệt để.", "nuoc_doi_mau", "khan_cap", "dong", 106.7234, 10.8195, datetime(2026, 10, 22, 15, 45), inspector_id, "Đã phối hợp Thanh tra Sở TNMT bắt quả tang cơ sở nhuộm xả tràn. Đã đình chỉ hoạt động và xử phạt vi phạm hành chính 150 triệu đồng.", datetime(2026, 10, 25, 16, 30)),
        
        ("Phạm Thị Bích", "0934567890", "Đường Tôn Thất Thuyết, Phường 1, Quận 4", "Mùi hóa chất hữu cơ bay nồng nặc theo gió từ phía Kênh Tẻ vào khu dân cư gây ngạt mũi cho người già và trẻ nhỏ.", "o_nhiem_mui", "trung_binh", "dong", 106.6985, 10.7512, datetime(2026, 9, 18, 19, 0), inspector_id, "Đã nhắc nhở sà lan vận chuyển bốc dỡ hàng hóa đậy kín bạt che và kiểm tra hệ thống thông khí trạm trung chuyển.", datetime(2026, 9, 20, 10, 0)),
        
        ("Đỗ Minh Trí", "0945678901", "Cầu Rạch Chiếc, P. An Phú, TP. Thủ Đức", "Nước thải có màu đục như sữa chua liên tục chảy từ miệng cống ven rạch Chiếc ra sông Đồng Nai suốt buổi chiều.", "xa_thai_trai_phep", "cao", "xu_ly", 106.7612, 10.8012, datetime(2026, 11, 8, 16, 20), inspector_id, "Đội quan trắc lưu động đã lấy 3 mẫu nước phân tích chỉ số TSS và COD, đang tiến hành đối chiếu với hồ sơ xả thải.", datetime(2026, 11, 9, 9, 30)),
        
        ("Vũ Đình Toàn", "0967890123", "Kênh Tân Hóa - Lò Gốm, Phường 8, Quận 6", "Xuất hiện rác thải công nghiệp vụn vải dính hóa chất trôi nổi dày đặc làm tắc nghẽn dòng chảy và bốc mùi chua nồng.", "xa_thai_trai_phep", "trung_binh", "tiep_nhan", 106.6389, 10.7485, datetime(2026, 11, 17, 7, 10), None, None, None),
        
        ("Hoàng Thu Nga", "0978901234", "Cầu Bông, Phường 3, Q. Bình Thạnh", "Nước Kênh Nhiêu Lộc chuyển sang màu nâu sẫm sau cơn mưa lớn, bọt khí nổi nhiều thành từng mảng lớn quanh chân cầu.", "nuoc_doi_mau", "trung_binh", "dong", 106.6945, 10.7923, datetime(2026, 8, 14, 16, 0), inspector_id, "Đã vận hành trạm bơm sục khí tạo oxy cưỡng bức trên kênh Nhiêu Lộc, màu nước đã hồi phục trong lành sau 24h.", datetime(2026, 8, 15, 17, 0)),
        
        ("Ngô Quốc Dũng", "0901234567", "Ngã ba Kênh Thầy Cai, Xã Tân An Hội, Củ Chi", "Ống xả chôn ngầm dưới tán dừa nước đang phun xả nước màu đen sánh sủi bọt ra Kênh Thầy Cai.", "xa_thai_trai_phep", "khan_cap", "xu_ly", 106.4912, 10.9785, datetime(2026, 11, 12, 11, 30), inspector_id, "Tổ trinh sát môi trường phối hợp Công an Huyện Củ Chi đang giám sát hiện trường, chuẩn bị khai quật đường ống ngầm.", datetime(2026, 11, 13, 8, 0)),
        
        ("Bùi Văn Phát", "0923456789", "Cảng Rau Quả, P. Phú Thuận, Quận 7", "Mùi dầu diesel nồng nặc và vết dầu loang dài hơn 200m trên mặt nước ven bờ sông Soài Rạp.", "xa_thai_trai_phep", "cao", "dong", 106.7412, 10.7289, datetime(2026, 10, 5, 14, 10), admin_id, "Đã điều động xuồng phao thả phao quây thấm dầu chuyên dụng xử lý triệt để và lập biên bản xử phạt tàu tiếp nhiên liệu.", datetime(2026, 10, 6, 16, 45)),
        
        ("Đặng Ánh Tuyết", "0956789012", "Cầu Rạch Tra, Xã Bình Mỹ, Huyện Củ Chi", "Nước rạch có mùi lưu huỳnh trứng thối nồng nặc, lá cây ven bờ bị héo rũ, nghi có xả chất tẩy rửa axit.", "o_nhiem_mui", "cao", "tiep_nhan", 106.6542, 10.9123, datetime(2026, 11, 18, 9, 0), None, None, None),
    ]

    total_feedback_added = 0
    for fb in feedbacks_data:
        ten, sdt, dc, nd, loai, ut, tt, lon, lat, tg, ng_xl, kq_xl, tg_xl = fb
        
        # Check xem nội dung đã có chưa
        exist_fb = db.query(PhanAnhCongDong).filter(PhanAnhCongDong.noi_dung == nd).first()
        if not exist_fb:
            p = PhanAnhCongDong(
                nguoi_dung_id=citizen_id,
                ten_nguoi_gui=ten,
                so_dien_thoai=sdt,
                dia_chi=dc,
                noi_dung=nd,
                loai_phan_anh=loai,
                muc_do_uu_tien=ut,
                trang_thai=tt,
                geom=f'SRID=4326;POINT({lon} {lat})',
                thoi_gian=tg,
                nguoi_xu_ly=ng_xl,
                ket_qua_xu_ly=kq_xl,
                thoi_gian_xu_ly=tg_xl,
                hinh_anh=["/uploads/sample_pollution_1.jpg"] if tt != 'tiep_nhan' else []
            )
            db.add(p)
            total_feedback_added += 1

    db.commit()
    print(f"-> Đã nạp thành công {total_feedback_added} phản ánh sự cố môi trường thực tế.")

    # TỔNG KẾT
    print("\n=== TỔNG KẾT DỮ LIỆU SAU KHI SEED ===")
    print("Tổng Cơ sở xả thải:", db.query(CoSoXaThai).count())
    print("Tổng Điểm xả thải:", db.query(DiemXaThai).count())
    print("Tổng Bản ghi Quan trắc:", db.query(QuanTracMoiTruong).count())
    print("Tổng Phản ánh cộng đồng:", db.query(PhanAnhCongDong).count())
    
    db.close()

if __name__ == "__main__":
    run_seed()

