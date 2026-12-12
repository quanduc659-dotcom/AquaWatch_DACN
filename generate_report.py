# -*- coding: utf-8 -*-
"""
Script tạo báo cáo
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from app.database import SessionLocal
from app.services.report_service import tao_bao_cao_excel, tao_bien_ban_kiem_tra_pdf


def generate_report(diem_xa_thai_id, tu_ngay, den_ngay, loai_bao_cao):
    """Tạo báo cáo"""
    db = SessionLocal()
    try:
        print(f"Đang tạo báo cáo {loai_bao_cao}...")
        print(f"  Điểm xả thải: {diem_xa_thai_id}")
        print(f"  Từ ngày: {tu_ngay}")
        print(f"  Đến ngày: {den_ngay}")
        
        if loai_bao_cao == 'excel':
            filepath = tao_bao_cao_excel(
                db=db,
                diem_xa_thai_id=diem_xa_thai_id,
                tu_ngay=tu_ngay,
                den_ngay=den_ngay
            )
        elif loai_bao_cao == 'pdf':
            filepath = tao_bien_ban_kiem_tra_pdf(
                db=db,
                diem_xa_thai_id=diem_xa_thai_id,
                tu_ngay=tu_ngay,
                den_ngay=den_ngay
            )
        else:
            print(f"[X] Loại báo cáo không hợp lệ: {loai_bao_cao}")
            return False
        
        print(f"[OK] Đã tạo báo cáo: {filepath}")
        return True
        
    except Exception as e:
        print(f"[X] Lỗi tạo báo cáo: {e}")
        return False
    finally:
        db.close()


def main():
    """Main function"""
    if len(sys.argv) < 5:
        print("Cách sử dụng: python generate_report.py <diem_xa_thai_id> <tu_ngay> <den_ngay> <loai_bao_cao>")
        print("Loại báo cáo: excel, pdf")
        sys.exit(1)
    
    diem_xa_thai_id = int(sys.argv[1])
    tu_ngay = sys.argv[2]
    den_ngay = sys.argv[3]
    loai_bao_cao = sys.argv[4]
    
    print("=========================================")
    print("TẠO BÁO CÁO")
    print("=========================================")
    print(f"Điểm xả thải ID: {diem_xa_thai_id}")
    print(f"Từ ngày: {tu_ngay}")
    print(f"Đến ngày: {den_ngay}")
    print(f"Loại báo cáo: {loai_bao_cao}")
    print("")
    
    if generate_report(diem_xa_thai_id, tu_ngay, den_ngay, loai_bao_cao):
        print("\n[OK] Tạo báo cáo thành công!")
    else:
        print("\n[X] Tạo báo cáo thất bại!")
        sys.exit(1)


if __name__ == "__main__":
    main()
