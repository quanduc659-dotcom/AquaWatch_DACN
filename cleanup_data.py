# -*- coding: utf-8 -*-
"""
Script xóa dữ liệu cũ
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from app.database import SessionLocal
from app.models.models import QuanTracMoiTruong
from datetime import datetime, timedelta


def cleanup_data(days=90):
    """Xóa dữ liệu cũ hơn số ngày chỉ định"""
    db = SessionLocal()
    try:
        # Tính ngày cắt
        cutoff_date = datetime.now() - timedelta(days=days)
        cutoff_date_str = cutoff_date.strftime('%Y-%m-%d')
        
        print(f"Đang xóa dữ liệu cũ hơn {days} ngày (trước {cutoff_date_str})...")
        
        # Đếm số bản ghi sẽ bị xóa
        count = db.query(QuanTracMoiTruong).filter(
            QuanTracMoiTruong.thoi_gian_do < cutoff_date
        ).count()

        if count == 0:
            print("[OK] Không có dữ liệu cũ để xóa")
            return True

        print(f"  Tìm thấy {count} bản ghi sẽ bị xóa")

        # Xóa dữ liệu
        deleted = db.query(QuanTracMoiTruong).filter(
            QuanTracMoiTruong.thoi_gian_do < cutoff_date
        ).delete()
        
        db.commit()
        
        print(f"[OK] Đã xóa {deleted} bản ghi")
        return True
        
    except Exception as e:
        print(f"[X] Lỗi xóa dữ liệu: {e}")
        db.rollback()
        return False
    finally:
        db.close()


def main():
    """Main function"""
    days = 90
    if len(sys.argv) > 1:
        try:
            days = int(sys.argv[1])
        except ValueError:
            print("[X] Số ngày không hợp lệ")
            sys.exit(1)
    
    print("=========================================")
    print("XÓA DỮ LIỆU CŨ")
    print("=========================================")
    print(f"Số ngày: {days}")
    print("")
    
    if cleanup_data(days):
        print("\n[OK] Xóa dữ liệu hoàn tất!")
    else:
        print("\n[X] Xóa dữ liệu thất bại!")
        sys.exit(1)


if __name__ == "__main__":
    main()
