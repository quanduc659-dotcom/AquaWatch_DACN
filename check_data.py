# -*- coding: utf-8 -*-
"""
Script kiểm tra dữ liệu
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from app.database import SessionLocal
from app.models.models import *


def check_data():
    """Kiểm tra dữ liệu trong database"""
    db = SessionLocal()
    try:
        print("=" * 50)
        print("KIỂM TRA DỮ LIỆU DATABASE")
        print("=" * 50)
        print()
        
        # Kiểm tra từng bảng
        tables = [
            ('QuanHuyen', QuanHuyen, 'quan_huyen'),
            ('SongRach', SongRach, 'song_rach'),
            ('CoSoXaThai', CoSoXaThai, 'co_so_xa_thai'),
            ('DiemXaThai', DiemXaThai, 'diem_xa_thai'),
            ('QuanTracMoiTruong', QuanTracMoiTruong, 'quan_trac_moi_truong'),
            ('PhanAnhCongDong', PhanAnhCongDong, 'phan_anh_cong_dong'),
            ('NDWITheoThang', NDWITheoThang, 'ndwi_theo_thang'),
            ('NguoiDung', NguoiDung, 'nguoi_dung'),
            ('PhienBanQCVN', PhienBanQCVN, 'phien_ban_qcvn'),
        ]
        
        for name, model, table_name in tables:
            count = db.query(model).count()
            print(f"{name:20} ({table_name:25}): {count:6} rows")
        
        print()
        
        # Kiểm tra dữ liệu mẫu
        print("Dữ liệu mẫu:")
        print("-" * 50)
        
        # Lấy vài bản ghi mẫu
        quan_huyen = db.query(QuanHuyen).first()
        if quan_huyen:
            print(f"QuanHuyen: {quan_huyen.ten_quan}")

        diem_xa = db.query(DiemXaThai).first()
        if diem_xa:
            print(f"DiemXaThai: {diem_xa.ten_diem_xa}")

        quan_trac = db.query(QuanTracMoiTruong).first()
        if quan_trac:
            print(f"QuanTrac: {quan_trac.thoi_gian_do} - {quan_trac.trang_thai_qcvn}")

        nguoi_dung = db.query(NguoiDung).first()
        if nguoi_dung:
            print(f"NguoiDung: {nguoi_dung.ten_dang_nhap} - {nguoi_dung.vai_tro}")
        
        return True
        
    except Exception as e:
        print(f"[X] Lỗi kiểm tra dữ liệu: {e}")
        return False
    finally:
        db.close()


def main():
    """Main function"""
    print("=========================================")
    print("KIỂM TRA DỮ LIỆU DATABASE")
    print("=========================================")
    print("")
    
    if check_data():
        print("\n[OK] Kiểm tra dữ liệu hoàn tất!")
    else:
        print("\n[X] Kiểm tra dữ liệu thất bại!")
        sys.exit(1)


if __name__ == "__main__":
    main()
