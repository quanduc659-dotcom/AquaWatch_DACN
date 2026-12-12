# -*- coding: utf-8 -*-
"""
Import ranh giới hành chính thật từ shapefile vào PostGIS:
  - TP.HCM (quận huyện) - 63.shp  -> bảng quan_huyen (22 đơn vị, thay ô vuông giả)
  - TP.HCM (phường xã) - 63.shp   -> bảng phuong_xa (312 phường/xã/thị trấn)

Cách dùng:
    python import_boundaries.py [--qh-shp DUONG_DAN] [--px-shp DUONG_DAN]

Mặc định đọc từ thư mục Downloads của user hiện tại.
"""

import os
import sys
import argparse
import unicodedata

# Fix encoding console Windows
try:
    sys.stdout.reconfigure(encoding='utf-8')
    sys.stderr.reconfigure(encoding='utf-8')
except Exception:
    pass

sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

import geopandas as gpd
from sqlalchemy import text
from app.database import engine

ROOT = os.path.dirname(os.path.abspath(__file__))
BOUNDARIES = os.path.join(ROOT, 'database', 'boundaries')
SHAPE_QH = os.path.join(
    BOUNDARIES,
    'TP. Hồ Chí Minh (quận huyện) - 63',
    'TP. Hồ Chí Minh (quận huyện) - 63.shp'
)
SHAPE_PX = os.path.join(
    BOUNDARIES,
    'TP. Hồ Chí Minh (phường xã) - 63',
    'TP. Hồ Chí Minh (phường xã) - 63.shp'
)


def ten_hien_thi(row) -> str:
    """Tạo tên hiển thị: 'Quận 1', 'Huyện Củ Chi', 'TP. Thủ Đức'"""
    loai = str(row['loai']).strip()
    ten = str(row['ten_huyen']).strip()
    if loai == 'Quận':
        return f'Quận {ten}'
    if loai == 'Huyện':
        return f'Huyện {ten}'
    if loai == 'Thành phố':
        return f'TP. {ten}'
    return ten


def loai_db(row) -> str:
    loai = str(row['loai']).strip()
    if loai == 'Quận':
        return 'quan'
    if loai == 'Huyện':
        return 'huyen'
    return 'tp_thu_duc'


def loai_xa_db(loai: str) -> str:
    """'Phường' -> 'phuong', 'Xã' -> 'xa', 'Thị trấn' -> 'thi_tran'"""
    mapping = {'Phường': 'phuong', 'Xã': 'xa', 'Thị trấn': 'thi_tran'}
    return mapping.get(str(loai).strip(), 'xa')


def geom_wkt(geom) -> str:
    """Chuyển geometry sang WKT MultiPolygon (4326)"""
    if geom.geom_type == 'Polygon':
        geom = geom.buffer(0)  # chuẩn hóa
        from shapely.geometry import MultiPolygon
        geom = MultiPolygon([geom])
    return geom.wkt


def tao_bang_phuong_xa(conn):
    conn.execute(text("""
        CREATE TABLE IF NOT EXISTS phuong_xa (
            id SERIAL PRIMARY KEY,
            ma_xa VARCHAR(20) UNIQUE NOT NULL,
            ten_xa VARCHAR(150) NOT NULL,
            loai VARCHAR(20),           -- 'phuong', 'xa', 'thi_tran'
            ma_huyen VARCHAR(10),       -- mã huyện thuộc về (tham chiếu ma_quan)
            ten_huyen VARCHAR(150),
            geom GEOMETRY(MultiPolygon, 4326),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """))
    conn.execute(text(
        "CREATE INDEX IF NOT EXISTS idx_phuong_xa_geom ON phuong_xa USING GIST(geom)"
    ))
    conn.execute(text(
        "CREATE INDEX IF NOT EXISTS idx_phuong_xa_huyen ON phuong_xa(ma_huyen)"
    ))


def import_quan_huyen(conn, gdf: gpd.GeoDataFrame):
    """Thay toàn bộ ranh giới giả bằng ranh giới thật từ shapefile"""
    print(f'\n=== IMPORT QUAN/HUYEN: {len(gdf)} don vi ===')

    # Gỡ tham chiếu FK trước khi xóa (co_so_xa_thai, nguoi_dung)
    conn.execute(text("UPDATE co_so_xa_thai SET quan_huyen_id = NULL"))
    conn.execute(text("UPDATE nguoi_dung SET quan_huyen_id = NULL"))
    conn.execute(text("DELETE FROM phuong_xa"))
    conn.execute(text("DELETE FROM quan_huyen"))

    inserted = 0
    for _, row in gdf.iterrows():
        ma = str(row['ma_huyen']).strip()
        ten = ten_hien_thi(row)
        loai = loai_db(row)
        wkt = geom_wkt(row.geometry)
        conn.execute(text("""
            INSERT INTO quan_huyen (ma_quan, ten_quan, loai, geom)
            VALUES (:ma, :ten, :loai,
                    ST_Multi(ST_GeomFromText(:wkt, 4326)))
        """), {'ma': ma, 'ten': ten, 'loai': loai, 'wkt': wkt})
        inserted += 1
    print(f'  Da insert {inserted} ranh gioi quan/huyen')

    # Gán lại quan_huyen_id cho co_so_xa_thai theo tên huyện.
    # Sắp xếp theo độ dài tên giảm dần để 'Quận 12' khớp trước 'Quận 1'
    # (tránh lỗi 'Quận 1' là chuỗi con của 'Quận 12').
    rows_qh = conn.execute(text(
        "SELECT id, ten_quan FROM quan_huyen"
    )).fetchall()
    candidates = sorted(rows_qh, key=lambda r: len(r[1]), reverse=True)

    def tim_quan_huyen(text_tim: str):
        """Tìm quan/huyen phù hợp nhất trong text (tên cơ sở + địa chỉ)."""
        for qh_id, ten_qh in candidates:
            if ten_qh and ten_qh in text_tim:
                return qh_id
        # Fallback: khớp phần tên lõi (bỏ tiền tố Quận/Huyện/TP.)
        for qh_id, ten_qh in candidates:
            core = ten_qh
            for prefix in ('Quận ', 'Huyện ', 'TP. '):
                if core.startswith(prefix):
                    core = core[len(prefix):]
                    break
            # Chỉ khớp core có độ dài >= 3 ký tự để tránh '1' khớp bừa
            if len(core) >= 3 and core in text_tim:
                return qh_id
        return None

    co_so = conn.execute(text(
        "SELECT id, ten_co_so, dia_chi FROM co_so_xa_thai"
    )).fetchall()
    cap_nhat = 0
    for cs_id, ten_cs, dia_chi in co_so:
        qh_id = tim_quan_huyen(f'{ten_cs or ""} {dia_chi or ""}')
        if qh_id:
            conn.execute(text(
                "UPDATE co_so_xa_thai SET quan_huyen_id=:qh WHERE id=:id"
            ), {'qh': qh_id, 'id': cs_id})
            cap_nhat += 1
    print(f'  Da gan lai quan_huyen_id cho {cap_nhat} co so')


def import_phuong_xa(conn, gdf: gpd.GeoDataFrame):
    """Import 312 phường/xã/thị trấn"""
    print(f'\n=== IMPORT PHUONG/XA: {len(gdf)} don vi ===')

    # Map ma_huyen -> id quan_huyen (ma_quan = ma_huyen trong bảng)
    rows_qh = conn.execute(text(
        "SELECT id, ma_quan FROM quan_huyen"
    )).fetchall()
    ma_to_id = {r[1]: r[0] for r in rows_qh}

    inserted = 0
    for _, row in gdf.iterrows():
        ma_xa = str(row['ma_xa']).strip()
        ten_xa = str(row['ten_xa']).strip()
        loai = loai_xa_db(row['loai'])
        ma_huyen = str(row['ma_huyen']).strip()
        ten_huyen = str(row['ten_huyen']).strip()
        qh_id = ma_to_id.get(ma_huyen)
        wkt = geom_wkt(row.geometry)

        conn.execute(text("""
            INSERT INTO phuong_xa (ma_xa, ten_xa, loai, ma_huyen, ten_huyen,
                                   geom)
            VALUES (:ma, :ten, :loai, :mah, :tenh,
                    ST_Multi(ST_GeomFromText(:wkt, 4326)))
        """), {
            'ma': ma_xa, 'ten': ten_xa, 'loai': loai,
            'mah': ma_huyen, 'tenh': ten_huyen, 'wkt': wkt
        })
        inserted += 1

    print(f'  Da insert {inserted} phuong/xa/thi tran')


def main():
    parser = argparse.ArgumentParser(description='Import ranh gioi hanh chinh tu shapefile')
    parser.add_argument('--qh-shp', default=SHAPE_QH, help='Duong dan shapefile quan/huyen')
    parser.add_argument('--px-shp', default=SHAPE_PX, help='Duong dan shapefile phuong/xa')
    args = parser.parse_args()

    print('Doc shapefile quan/huyen...')
    gdf_qh = gpd.read_file(args.qh_shp)
    print(f'  {len(gdf_qh)} features, CRS={gdf_qh.crs}')

    print('Doc shapefile phuong/xa...')
    gdf_px = gpd.read_file(args.px_shp)
    print(f'  {len(gdf_px)} features, CRS={gdf_px.crs}')

    if str(gdf_qh.crs) != 'EPSG:4326':
        gdf_qh = gdf_qh.to_crs('EPSG:4326')
    if str(gdf_px.crs) != 'EPSG:4326':
        gdf_px = gdf_px.to_crs('EPSG:4326')

    with engine.begin() as conn:
        tao_bang_phuong_xa(conn)
        import_quan_huyen(conn, gdf_qh)
        import_phuong_xa(conn, gdf_px)

    # Thống kê
    with engine.connect() as conn:
        n_qh = conn.execute(text('SELECT COUNT(*) FROM quan_huyen')).scalar()
        n_px = conn.execute(text('SELECT COUNT(*) FROM phuong_xa')).scalar()
        print(f'\n[OK] quan_huyen: {n_qh} | phuong_xa: {n_px}')
        print('Xong! Refresh http://localhost:8000 de thay ranh gioi that.')


if __name__ == '__main__':
    main()
