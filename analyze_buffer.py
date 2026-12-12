# -*- coding: utf-8 -*-
"""
Script phân tích vùng đệm
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from app.database import SessionLocal
from sqlalchemy import text
import json


def analyze_buffer(diem_xa_thai_id, ban_kinh_m):
    """Phân tích vùng đệm"""
    db = SessionLocal()
    try:
        print(f"Đang phân tích vùng đệm...")
        print(f"  Điểm xả thải: {diem_xa_thai_id}")
        print(f"  Bán kính: {ban_kinh_m} m")
        
        # Gọi hàm PostGIS: phan_tich_vung_dem trả về geometry,
        # truyền thẳng vào tim_doi_tuong_nhay_cam trong cùng câu SQL
        doi_tuong_nhay_cam = db.execute(
            text("""
                SELECT loai_doi_tuong, ten_doi_tuong, khoang_cach_m
                FROM tim_doi_tuong_nhay_cam(
                    phan_tich_vung_dem(:diem_id, :ban_kinh)
                )
            """),
            {"diem_id": diem_xa_thai_id, "ban_kinh": ban_kinh_m}
        ).fetchall()

        # GeoJSON vùng đệm
        vung_dem_geojson = db.execute(
            text("SELECT ST_AsGeoJSON(phan_tich_vung_dem(:diem_id, :ban_kinh))"),
            {"diem_id": diem_xa_thai_id, "ban_kinh": ban_kinh_m}
        ).scalar()
        
        print("[OK] Phân tích hoàn tất!")
        print(f"  Vùng đệm GeoJSON: {vung_dem_geojson[:100]}...")
        print(f"  Số đối tượng nhạy cảm: {len(doi_tuong_nhay_cam)}")
        
        for obj in doi_tuong_nhay_cam:
            print(f"    - {obj[0]}: {obj[1]} (cách {obj[2]:.2f} m)")
        
        # Lưu kết quả ra file
        output_file = f"buffer_analysis_{diem_xa_thai_id}_{ban_kinh_m}m.json"
        with open(output_file, 'w', encoding='utf-8') as f:
            json.dump({
                'vung_dem_geojson': vung_dem_geojson,
                'danh_sach_nhay_cam': [
                    {
                        'loai_doi_tuong': obj[0],
                        'ten_doi_tuong': obj[1],
                        'khoang_cach_m': obj[2]
                    }
                    for obj in doi_tuong_nhay_cam
                ],
                'ban_kinh_m': ban_kinh_m
            }, f, ensure_ascii=False, indent=2)
        
        print(f"[OK] Đã lưu kết quả ra {output_file}")
        
        return True
        
    except Exception as e:
        print(f"[X] Lỗi phân tích: {e}")
        return False
    finally:
        db.close()


def main():
    """Main function"""
    if len(sys.argv) < 3:
        print("Cách sử dụng: python analyze_buffer.py <diem_xa_thai_id> <ban_kinh_m>")
        sys.exit(1)
    
    diem_xa_thai_id = int(sys.argv[1])
    ban_kinh_m = float(sys.argv[2])
    
    print("=========================================")
    print("PHÂN TÍCH VÙNG ĐỆM")
    print("=========================================")
    print(f"Điểm xả thải ID: {diem_xa_thai_id}")
    print(f"Bán kính: {ban_kinh_m} m")
    print("")
    
    if analyze_buffer(diem_xa_thai_id, ban_kinh_m):
        print("\n[OK] Phân tích hoàn tất!")
    else:
        print("\n[X] Phân tích thất bại!")
        sys.exit(1)


if __name__ == "__main__":
    main()
