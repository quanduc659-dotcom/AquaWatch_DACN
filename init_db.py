# -*- coding: utf-8 -*-
"""
Script khởi tạo database: chạy 2 file SQL trong database/
  01_create_postgis_tables.sql - tạo bảng + hàm PostGIS
  02_sample_data.sql          - dữ liệu mẫu
"""

import os
import sys

# Fix encoding console Windows (cp1252) khi print tieng Viet
try:
    sys.stdout.reconfigure(encoding='utf-8')
    sys.stderr.reconfigure(encoding='utf-8')
except Exception:
    pass

sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from app.database import engine


def chay_file_sql(duong_dan: str) -> bool:
    """Thực thi toàn bộ nội dung 1 file .sql qua psycopg2"""
    if not os.path.exists(duong_dan):
        print(f"[X] Không tìm thấy file: {duong_dan}")
        return False

    print(f"Đang chạy: {duong_dan}")
    with open(duong_dan, encoding='utf-8') as f:
        sql = f.read()

    try:
        with engine.raw_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(sql)
            conn.commit()
        print(f"[OK] Hoàn tất: {duong_dan}")
        return True
    except Exception as e:
        print(f"[X] Lỗi khi chạy {duong_dan}: {e}")
        return False


def import_ranh_gioi():
    """Import ranh giới hành chính thật từ shapefile trong database/boundaries/"""
    try:
        import import_boundaries
        import geopandas as gpd
        from sqlalchemy import text
        from app.database import engine

        print("\nĐang import ranh giới hành chính thật (shapefile)...")
        gdf_qh = gpd.read_file(import_boundaries.SHAPE_QH)
        gdf_px = gpd.read_file(import_boundaries.SHAPE_PX)
        if str(gdf_qh.crs) != 'EPSG:4326':
            gdf_qh = gdf_qh.to_crs('EPSG:4326')
        if str(gdf_px.crs) != 'EPSG:4326':
            gdf_px = gdf_px.to_crs('EPSG:4326')

        with engine.begin() as conn:
            import_boundaries.tao_bang_phuong_xa(conn)
            import_boundaries.import_quan_huyen(conn, gdf_qh)
            import_boundaries.import_phuong_xa(conn, gdf_px)
        print("[OK] Da import ranh gioi that")
        return True
    except Exception as e:
        print(f"[!] Khong import duoc ranh gioi that: {e}")
        print("    (Ran gioi gia trong 02_sample_data.sql van duoc giu)")
        return False


def kiem_tra_du_lieu():
    """Kiểm tra nhanh số bản ghi các bảng chính"""
    from sqlalchemy import text
    with engine.connect() as conn:
        for table in ['quan_huyen', 'song_rach', 'co_so_xa_thai',
                      'diem_xa_thai', 'quan_trac_moi_truong',
                      'phan_anh_cong_dong', 'ndwi_theo_thang', 'nguoi_dung']:
            try:
                n = conn.execute(text(f"SELECT COUNT(*) FROM {table}")).scalar()
                print(f"  {table}: {n} bản ghi")
            except Exception as e:
                print(f"  {table}: LỖI - {e}")


def main():
    print("=========================================")
    print("KHỞI TẠO DATABASE WEB GIS")
    print("=========================================")

    db_dir = os.path.join(os.path.dirname(__file__), 'database')

    ok1 = chay_file_sql(os.path.join(db_dir, '01_create_postgis_tables.sql'))
    ok2 = chay_file_sql(os.path.join(db_dir, '02_sample_data.sql'))

    if ok1 and ok2:
        print("\n[OK] Khởi tạo database thành công!")
        import_ranh_gioi()
        print("\nKiểm tra dữ liệu:")
        kiem_tra_du_lieu()
        print("\nBây giờ bạn có thể chạy backend:")
        print("  cd backend")
        print("  python -m app.main")
        print("  -> http://localhost:8000")
    else:
        print("\n[X] Khởi tạo thất bại - kiểm tra PostgreSQL/PostGIS")
        sys.exit(1)


if __name__ == "__main__":
    main()
