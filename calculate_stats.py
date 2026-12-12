# -*- coding: utf-8 -*-
"""
Script tính toán thống kê
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from app.database import SessionLocal
from app.models.models import QuanTracMoiTruong
from datetime import datetime
import pandas as pd


def calculate_stats(year=None):
    """Tính toán thống kê"""
    db = SessionLocal()
    try:
        query = db.query(QuanTracMoiTruong)
        
        if year:
            query = query.filter(
                QuanTracMoiTruong.thoi_gian_do >= datetime(year, 1, 1),
                QuanTracMoiTruong.thoi_gian_do <= datetime(year, 12, 31, 23, 59, 59)
            )
        
        results = query.all()
        
        print("=" * 50)
        print(f"THỐNG KÊ QUAN TRẮC - NĂM {year or 'TẤT CẢ'}")
        print("=" * 50)
        print(f"Tổng số lần quan trắc: {len(results)}")
        print()
        
        # Thống kê theo trạng thái
        thong_ke_trang_thai = {'DAT': 0, 'CANH_BAO': 0, 'VI_PHAM': 0}
        for r in results:
            if r.trang_thai_qcvn in thong_ke_trang_thai:
                thong_ke_trang_thai[r.trang_thai_qcvn] += 1
        
        print("Phân bố trạng thái:")
        for status, count in thong_ke_trang_thai.items():
            percentage = (count / len(results) * 100) if results else 0
            print(f"  {status}: {count} ({percentage:.1f}%)")
        print()
        
        # Thống kê theo chỉ số
        chi_so_data = {
            'pH': [],
            'COD': [],
            'BOD5': [],
            'TSS': [],
            'Amoni (NH4+)': [],
        }

        for r in results:
            if r.ph:
                chi_so_data['pH'].append(r.ph)
            if r.cod:
                chi_so_data['COD'].append(r.cod)
            if r.bod5:
                chi_so_data['BOD5'].append(r.bod5)
            if r.tss:
                chi_so_data['TSS'].append(r.tss)
            if r.nh4_plus:
                chi_so_data['Amoni (NH4+)'].append(r.nh4_plus)
        
        print("Thống kê các chỉ số:")
        for chi_so, values in chi_so_data.items():
            if values:
                avg = sum(values) / len(values)
                min_val = min(values)
                max_val = max(values)
                print(f"  {chi_so}:")
                print(f"    Trung bình: {avg:.2f}")
                print(f"    Min: {min_val:.2f}")
                print(f"    Max: {max_val:.2f}")
                print(f"    Số lượng: {len(values)}")
        print()
        
        # Tạo DataFrame để export
        df_data = []
        for r in results:
            df_data.append({
                'Thời gian đo': r.thoi_gian_do,
                'Điểm xả thải': r.diem_xa_thai_id,
                'pH': r.ph,
                'COD': r.cod,
                'BOD5': r.bod5,
                'TSS': r.tss,
                'Amoni': r.nh4_plus,
                'Cmax': r.c_max,
                'Trạng thái': r.trang_thai_qcvn
            })
        
        df = pd.DataFrame(df_data)
        
        # Export Excel
        filename = f"thong_ke_{year or 'all'}_{datetime.now().strftime('%Y%m%d')}.xlsx"
        df.to_excel(filename, index=False)
        print(f"[OK] Đã export thống kê ra {filename}")
        
        return True
        
    except Exception as e:
        print(f"[X] Lỗi tính toán thống kê: {e}")
        return False
    finally:
        db.close()


def main():
    """Main function"""
    year = None
    if len(sys.argv) > 1:
        try:
            year = int(sys.argv[1])
        except ValueError:
            print("[X] Năm không hợp lệ")
            sys.exit(1)
    
    print("=========================================")
    print("TÍNH TOÁN THỐNG KÊ")
    print("=========================================")
    print(f"Năm: {year or 'Tất cả'}")
    print("")
    
    if calculate_stats(year):
        print("\n[OK] Tính toán thống kê hoàn tất!")
    else:
        print("\n[X] Tính toán thống kê thất bại!")
        sys.exit(1)


if __name__ == "__main__":
    main()
