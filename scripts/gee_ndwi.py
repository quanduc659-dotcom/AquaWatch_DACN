# -*- coding: utf-8 -*-
"""
Script trích xuất chỉ số NDWI (Normalized Difference Water Index) từ ảnh
Sentinel-2 L2A trên Google Earth Engine cho các điểm xả thải TP.HCM.

NDWI = (Green - NIR) / (Green + NIR)
  - Dải Green: B03, NIR: B08 (Sentinel-2 L2A, SR)
  - Giá trị gần 1: mặt nước; gần 0/âm: đất/ô nhiễm

Kết quả được xuất ra CSV để nạp vào bảng ndwi_theo_thang
(PK: diem_xa_id, nam, thang).

Yêu cầu:
    pip install earthengine-api pandas
    earthengine authenticate

Cách dùng:
    python scripts/gee_ndwi.py --diem-xa-id 1 --nam 2024 --thang 1
    python scripts/gee_ndwi.py --all --nam-tu 2020 --nam-den 2026
"""

import argparse
import sys
from pathlib import Path

# Cho phép chạy trực tiếp: python scripts/gee_ndwi.py
theo_muc = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(theo_muc / 'backend'))

import ee  # noqa: E402
import pandas as pd  # noqa: E402
from sqlalchemy import text  # noqa: E402
from app.database import SessionLocal  # noqa: E402

# Vùng quan tâm: toàn TP.HCM (bbox WGS84)
TP_HCM_BBOX = [106.37, 10.36, 106.95, 11.15]  # [west, south, east, north]
BUFFER_M = 500  # Vùng đệm 500m quanh điểm xả (theo đề cương)


def khoi_tao_gee():
    """Khởi tạo kết nối Google Earth Engine"""
    try:
        ee.Initialize()
    except Exception:
        print("Chưa xác thực Earth Engine. Chạy: earthengine authenticate")
        raise


def lay_diem_xa_tu_db(diem_xa_id: int = None):
    """Lấy danh sách điểm xả (id, ten, lon, lat) từ PostGIS"""
    db = SessionLocal()
    try:
        sql = """
            SELECT d.id, d.ten_diem_xa,
                   ST_X(d.geom) AS lon, ST_Y(d.geom) AS lat
            FROM diem_xa_thai d
            WHERE d.geom IS NOT NULL
        """
        params = {}
        if diem_xa_id:
            sql += " AND d.id = :id"
            params['id'] = diem_xa_id
        rows = db.execute(text(sql), params).fetchall()
        return [{'id': r[0], 'ten': r[1], 'lon': r[2], 'lat': r[3]} for r in rows]
    finally:
        db.close()


def tinh_ndwi_thang(lon: float, lat: float, nam: int, thang: int):
    """
    Tính NDWI trung bình/median + cloud cover trong buffer quanh điểm,
    từ ảnh Sentinel-2 L2A ít mây trong tháng chỉ định.
    """
    # Bộ lọc thời gian: đầu -> cuối tháng
    thang_str = f'{nam}-{thang:02d}'
    import calendar
    ngay_cuoi = calendar.monthrange(nam, thang)[1]

    # Điểm + buffer 500m
    diem = ee.Geometry.Point([lon, lat]).buffer(BUFFER_M)

    # Sentinel-2 L2A, ít mây (<30%), trong tháng
    s2 = (ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
          .filterBounds(diem)
          .filterDate(f'{nam}-{thang:02d}-01', f'{nam}-{thang:02d}-{ngay_cuoi}')
          .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 30)))

    so_anh = s2.size().getInfo()
    if so_anh == 0:
        return None

    def ndwi_band(img):
        ndwi = img.normalizedDifference(['B03', 'B08']).rename('ndwi')
        return img.addBands(ndwi)

    # Median composite để giảm nhiễu
    composite = s2.map(ndwi_band).median().clip(diem)

    # Thống kê NDWI trong vùng đệm
    stats = composite.select('ndwi').reduceRegion(
        reducer=ee.Reducer.mean().combine(
            ee.Reducer.median(), '', True
        ).combine(
            ee.Reducer.count(), '', True
        ),
        geometry=diem,
        scale=10,
        maxPixels=1e9,
        bestEffort=True
    ).getInfo()

    ndwi_mean = stats.get('ndwi_mean')
    ndwi_median = stats.get('ndwi_median')
    so_pixel = stats.get('ndwi_count')

    if ndwi_mean is None:
        return None

    # Cloud cover trung bình của các ảnh dùng tính
    cloud = s2.aggregate_mean('CLOUDY_PIXEL_PERCENTAGE').getInfo()

    return {
        'ndwi_mean': round(float(ndwi_mean), 4),
        'ndwi_median': round(float(ndwi_median), 4) if ndwi_median is not None else None,
        'cloud_cover': round(float(cloud), 2) if cloud is not None else None,
        'so_anh': int(so_pixel) if so_pixel else so_anh,
    }


def luu_vao_db(diem_xa_id: int, nam: int, thang: int, ket_qua: dict):
    """UPSERT vào ndwi_theo_thang (PK: diem_xa_id, nam, thang)"""
    db = SessionLocal()
    try:
        db.execute(text("""
            INSERT INTO ndwi_theo_thang
                (diem_xa_id, nam, thang, ndwi_mean, ndwi_median, cloud_cover, so_anh)
            VALUES (:diem, :nam, :thang, :mean, :median, :cloud, :so_anh)
            ON CONFLICT (diem_xa_id, nam, thang) DO UPDATE SET
                ndwi_mean = EXCLUDED.ndwi_mean,
                ndwi_median = EXCLUDED.ndwi_median,
                cloud_cover = EXCLUDED.cloud_cover,
                so_anh = EXCLUDED.so_anh
        """), {
            'diem': diem_xa_id, 'nam': nam, 'thang': thang,
            'mean': ket_qua['ndwi_mean'], 'median': ket_qua['ndwi_median'],
            'cloud': ket_qua['cloud_cover'], 'so_anh': ket_qua['so_anh'],
        })
        db.commit()
    finally:
        db.close()


def xuat_csv(ket_qua: list, filepath: str):
    """Xuất kết quả ra CSV"""
    df = pd.DataFrame(ket_qua)
    df.to_csv(filepath, index=False, encoding='utf-8-sig')
    print(f"[OK] Da xuat CSV: {filepath}")


def main():
    parser = argparse.ArgumentParser(description='Trich xuat NDWI Sentinel-2 tu Google Earth Engine')
    parser.add_argument('--diem-xa-id', type=int, help='ID diem xa thai cu the')
    parser.add_argument('--nam', type=int, default=2024, help='Nam (mac dinh 2024)')
    parser.add_argument('--thang', type=int, default=1, help='Thang 1-12 (mac dinh 1)')
    parser.add_argument('--nam-tu', type=int, help='Nam bat dau (khi dung --all)')
    parser.add_argument('--nam-den', type=int, help='Nam ket thuc (khi dung --all)')
    parser.add_argument('--all', action='store_true', help='Xu ly tat ca thang trong khoang nam')
    parser.add_argument('--csv', type=str, help='Duong dan file CSV dau ra')
    parser.add_argument('--dry-run', action='store_true', help='Chi tinh, khong luu DB')
    args = parser.parse_args()

    print('Khoi tao Google Earth Engine...')
    khoi_tao_gee()

    diem_ds = lay_diem_xa_tu_db(args.diem_xa_id)
    if not diem_ds:
        print('[X] Khong tim thay diem xa thai nao co toa do')
        sys.exit(1)
    print(f'Tim thay {len(diem_ds)} diem xa thai')

    # Danh sach (nam, thang) can xu ly
    if args.all:
        nam_tu = args.nam_tu or 2020
        nam_den = args.nam_den or 2026
        ky = [(n, t) for n in range(nam_tu, nam_den + 1) for t in range(1, 13)]
    else:
        ky = [(args.nam, args.thang)]

    ket_qua = []
    for d in diem_ds:
        for nam, thang in ky:
            print(f'Dang tinh NDWI: diem {d["id"]} - {nam}-{thang:02d} ...', end=' ')
            try:
                kq = tinh_ndwi_thang(d['lon'], d['lat'], nam, thang)
            except Exception as e:
                print(f'Loi: {e}')
                continue

            if kq is None:
                print('Khong co anh Sentinel-2 (hoac qua nhieu may)')
                continue

            print(f'NDWI mean={kq["ndwi_mean"]}, median={kq["ndwi_median"]}, anh={kq["so_anh"]}')
            ket_qua.append({
                'diem_xa_id': d['id'], 'ten_diem_xa': d['ten'],
                'nam': nam, 'thang': thang, **kq
            })

            if not args.dry_run:
                luu_vao_db(d['id'], nam, thang, kq)

    if args.csv and ket_qua:
        xuat_csv(ket_qua, args.csv)

    print(f'\nHoan tat: {len(ket_qua)} ban ghi NDWI')


if __name__ == '__main__':
    main()
