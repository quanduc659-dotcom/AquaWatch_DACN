import json
import os
import uuid
import io
import zipfile
from datetime import datetime
from typing import Optional

import pandas as pd
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from sqlalchemy import text

from app.database import get_db
from app.models.models import QuanTracMoiTruong, DiemXaThai, NguoiDung, CoSoXaThai
from app.schemas.schemas import (
    QCVNRequest, QCVNResponse, VungDemRequest, VungDemResponse,
    DoiTuongNhayCamResponse, BaoCaoRequest, QuanTracMoiTruongCreate
)
from app.services.qcvn_service import doi_chieu_qcvn, doi_chieu_tat_ca_chi_so
from app.services.report_service import (
    tao_bao_cao_excel, tao_bien_ban_kiem_tra_pdf, tao_bao_cao_thong_ke
)
from app.api.routes import yeu_cau_vai_tro, tao_thong_bao
from geoalchemy2.functions import ST_MakePoint, ST_SetSRID

router = APIRouter()

CHI_SO_QUAN_TRAC = ['ph', 'bod5', 'cod', 'tss', 'nh4_plus']


# ============================================================================
# ENDPOINT 1: ĐỐI CHIẾU QCVN
# ============================================================================
@router.post("/qcvn/doi-chieu", response_model=QCVNResponse)
async def doi_chieu_qcvn_endpoint(
    request: QCVNRequest,
    db: Session = Depends(get_db)
):
    """
    Đối chiếu giá trị đo với QCVN:
    - Tra cứu Kq theo lưu lượng nguồn tiếp nhận Q (m3/s)
    - Tra cứu Kf theo lưu lượng nguồn thải F (m3/ngay)
    - Tính Cmax = C x Kq x Kf
    - Gán nhãn trạng thái DAT / CANH_BAO / VI_PHAM
    """
    diem = db.query(DiemXaThai).filter(DiemXaThai.id == request.diem_xa_thai_id).first()
    if not diem:
        raise HTTPException(status_code=404, detail="Diem xa thai khong ton tai")

    qcvn = diem.qcvn_ap_dung or 'QCVN_40:2011'
    # Nếu client không truyền Q/F thì lấy mặc định từ hồ sơ điểm xả
    q = request.luong_nguon_tiep_nhan if request.luong_nguon_tiep_nhan is not None \
        else diem.luu_luong_tiep_nhan
    f = request.luong_nguon_thai if request.luong_nguon_thai is not None \
        else diem.luu_luong_thiet_ke

    if '40' in qcvn and (q is None or f is None):
        raise HTTPException(
            status_code=400,
            detail="QCVN 40 yeu cau luu luong nguon tiep nhan (Q) va nguon thai (F)"
        )

    ket_qua = doi_chieu_qcvn(
        chi_so=request.chi_so,
        gia_tri_do=request.gia_tri_do,
        luong_nguon_tiep_nhan=q,
        luong_nguon_thai=f,
        qcvn=qcvn,
        cot_qcvn=request.cot_qcvn
    )

    if 'error' in ket_qua:
        raise HTTPException(status_code=400, detail=ket_qua['error'])

    return QCVNResponse(**ket_qua)


@router.post("/qcvn/luu-quan-trac")
async def luu_quan_trac(
    quan_trac: QuanTracMoiTruongCreate,
    db: Session = Depends(get_db),
    _: NguoiDung = Depends(yeu_cau_vai_tro('ROLE_ADMIN', 'ROLE_INSPECTOR'))
):
    """
    Lưu mẫu quan trắc và tự động đối chiếu QCVN cho toàn bộ chỉ số,
    gán trang_thai_qcvn tổng hợp (DAT/CANH_BAO/VI_PHAM).
    Chỉ dành cho Admin và Cán bộ kiểm tra.
    """
    diem = db.query(DiemXaThai).filter(DiemXaThai.id == quan_trac.diem_xa_id).first()
    if not diem:
        raise HTTPException(status_code=404, detail="Diem xa thai khong ton tai")

    if diem.trang_thai == 'dong_cua' or (diem.co_so and diem.co_so.trang_thai == 'dong_cua'):
        raise HTTPException(
            status_code=400,
            detail="Cơ sở hoặc điểm xả đã đóng cửa vĩnh viễn, không thể nhập mẫu quan trắc mới"
        )

    do_duoc = {cs: getattr(quan_trac, cs) for cs in CHI_SO_QUAN_TRAC}
    if all(v is None for v in do_duoc.values()):
        raise HTTPException(
            status_code=400,
            detail="Vui lòng nhập ít nhất 1 chỉ số quan trắc (pH, BOD5, COD, TSS hoặc NH4+)"
        )

    qcvn = diem.qcvn_ap_dung or 'QCVN_40:2011'
    q = diem.luu_luong_tiep_nhan
    f = diem.luu_luong_thiet_ke

    ket_qua = doi_chieu_tat_ca_chi_so(do_duoc, q, f, qcvn)

    data = quan_trac.model_dump()
    data['trang_thai_qcvn'] = ket_qua['trang_thai_tong']
    db_qt = QuanTracMoiTruong(**data)
    db.add(db_qt)
    db.flush()

    tt_tong = ket_qua['trang_thai_tong']
    if tt_tong in ('VI_PHAM', 'CANH_BAO'):
        for role in ('ROLE_ADMIN', 'ROLE_INSPECTOR'):
            tao_thong_bao(
                db,
                tieu_de=f"{'Vi phạm' if tt_tong == 'VI_PHAM' else 'Cảnh báo'} QCVN tại {diem.ten_diem_xa}",
                noi_dung=f"Mẫu quan trắc #{db_qt.id} ghi nhận trạng thái {tt_tong}. Cần kiểm tra & xử lý.",
                loai=tt_tong,
                vai_tro_nhan=role,
                lien_ket='/van-hanh?tab=alerts',
            )
    else:
        tao_thong_bao(
            db,
            tieu_de=f"Hoàn thành quan trắc Đạt chuẩn tại {diem.ten_diem_xa}",
            noi_dung=f"Mẫu #{db_qt.id} đạt ngưỡng QCVN cho phép.",
            loai='TIEN_DO',
            vai_tro_nhan='ROLE_ADMIN',
            lien_ket='/van-hanh?tab=lich_su',
        )

    db.commit()
    db.refresh(db_qt)

    return {
        "message": "Luu quan trac thanh cong",
        "id": db_qt.id,
        "trang_thai_tong": ket_qua['trang_thai_tong'],
        "chi_tiet": {k: v for k, v in ket_qua.items() if k != 'trang_thai_tong'}
    }


# ============================================================================
# ENDPOINT 2: PHÂN TÍCH VÙNG ĐỆM (ST_Buffer)
# ============================================================================
@router.post("/vung-dem/phan-tich", response_model=VungDemResponse)
async def phan_tich_vung_dem_endpoint(
    request: VungDemRequest,
    db: Session = Depends(get_db)
):
    """
    Phân tích vùng đệm ảnh hưởng sự cố:
    - Gọi hàm PostGIS phan_tich_vung_dem: EPSG 4326 -> 5899 (VN-2000)
      -> ST_Buffer(ban kinh m) -> EPSG 4326
    - Trả về GeoJSON vùng đệm + danh sách đối tượng nhạy cảm
    """
    diem = db.query(DiemXaThai).filter(DiemXaThai.id == request.diem_xa_thai_id).first()
    if not diem:
        raise HTTPException(status_code=404, detail="Diem xa thai khong ton tai")

    try:
        # GeoJSON của vùng đệm (hàm trả về geometry 4326)
        geojson_str = db.execute(
            text("SELECT ST_AsGeoJSON(phan_tich_vung_dem(:diem_id, :ban_kinh))"),
            {"diem_id": request.diem_xa_thai_id, "ban_kinh": request.ban_kinh_m}
        ).scalar()

        # Đối tượng nhạy cảm trong vùng đệm
        rows = db.execute(
            text("""
                SELECT loai_doi_tuong, ten_doi_tuong, khoang_cach_m
                FROM tim_doi_tuong_nhay_cam(
                    phan_tich_vung_dem(:diem_id, :ban_kinh)
                )
            """),
            {"diem_id": request.diem_xa_thai_id, "ban_kinh": request.ban_kinh_m}
        ).fetchall()

        danh_sach = [
            DoiTuongNhayCamResponse(
                loai_doi_tuong=r[0],
                ten_doi_tuong=r[1],
                khoang_cach_m=float(r[2]) if r[2] is not None else 0.0
            )
            for r in rows
        ]

        return VungDemResponse(
            vung_dem_geojson=json.loads(geojson_str) if geojson_str else {},
            danh_sach_nhay_cam=danh_sach,
            ban_kinh_m=request.ban_kinh_m
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Loi phan tich vung dem: {str(e)}")


@router.post("/vung-dem/dem-nguoi-dan")
async def dem_nguoi_dan_trong_vung_dem(
    request: VungDemRequest,
    db: Session = Depends(get_db)
):
    """
    Đếm số quận/huyện bị vùng đệm cắt qua và ước tính dân số ảnh hưởng.
    """
    try:
        so_quan_huyen = db.execute(
            text("""
                SELECT COUNT(DISTINCT qh.id)
                FROM quan_huyen qh
                WHERE ST_Intersects(
                    phan_tich_vung_dem(:diem_id, :ban_kinh), qh.geom
                )
            """),
            {"diem_id": request.diem_xa_thai_id, "ban_kinh": request.ban_kinh_m}
        ).scalar() or 0

        # Ước tính: trung bình ~500.000 người/quận-huyện (giả định phục vụ demo)
        dan_so_uoc_tinh = so_quan_huyen * 500000

        return {
            "so_quan_huyen_bi_anh_huong": so_quan_huyen,
            "dan_so_uoc_tinh": dan_so_uoc_tinh,
            "ban_kinh_m": request.ban_kinh_m
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Loi dem dan so: {str(e)}")


# ============================================================================
# ENDPOINT 3: XUẤT BÁO CÁO
# ============================================================================
@router.post("/bao-cao/excel")
async def xuat_bao_cao_excel_endpoint(
    request: BaoCaoRequest,
    db: Session = Depends(get_db)
):
    """Xuất báo cáo Excel về quan trắc môi trường (pandas + openpyxl)"""
    try:
        filepath = tao_bao_cao_excel(
            db=db,
            diem_xa_thai_id=request.diem_xa_thai_id,
            tu_ngay=str(request.tu_ngay),
            den_ngay=str(request.den_ngay)
        )
        return {
            "message": "Xuat bao cao Excel thanh cong",
            "filepath": filepath,
            "download_url": f"/downloads/{os.path.basename(filepath)}"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Loi xuat bao cao: {str(e)}")


@router.post("/bao-cao/pdf")
async def xuat_bao_cao_pdf_endpoint(
    request: BaoCaoRequest,
    db: Session = Depends(get_db)
):
    """Xuất biên bản kiểm tra PDF kèm QR Code + snapshot bản đồ"""
    if not request.diem_xa_thai_id:
        raise HTTPException(status_code=400, detail="Can chi dinh diem xa thai cho bien ban PDF")

    try:
        filepath = tao_bien_ban_kiem_tra_pdf(
            db=db,
            diem_xa_thai_id=request.diem_xa_thai_id,
            tu_ngay=str(request.tu_ngay),
            den_ngay=str(request.den_ngay)
        )
        return {
            "message": "Xuat bien ban PDF thanh cong",
            "filepath": filepath,
            "download_url": f"/downloads/{os.path.basename(filepath)}"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Loi xuat bien ban: {str(e)}")


@router.get("/bao-cao/thong-ke")
async def lay_bao_cao_thong_ke(
    nam: Optional[int] = None,
    db: Session = Depends(get_db)
):
    """Báo cáo thống kê tổng quan (cho Admin Dashboard)"""
    try:
        return tao_bao_cao_thong_ke(db=db, nam=nam)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Loi lay thong ke: {str(e)}")


# ============================================================================
# ENDPOINT: UPLOAD ẢNH
# ============================================================================
@router.post("/upload/anh")
async def upload_anh(file: UploadFile = File(...)):
    """Upload ảnh hiện trường từ người dân"""
    if not file.content_type or not file.content_type.startswith('image/'):
        raise HTTPException(status_code=400, detail="Chi chap nhan file anh")

    ext = (file.filename or '').split('.')[-1].lower()
    if ext not in ('jpg', 'jpeg', 'png', 'webp', 'gif'):
        raise HTTPException(status_code=400, detail="Dinh dang anh khong hop le")

    upload_dir = os.path.join('uploads', 'phan_anh')
    os.makedirs(upload_dir, exist_ok=True)

    filename = f"{uuid.uuid4().hex}.{ext}"
    filepath = os.path.join(upload_dir, filename)

    content = await file.read()
    # Giới hạn 10MB
    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File anh vuot qua 10MB")

    with open(filepath, 'wb') as buffer:
        buffer.write(content)

    return {
        "message": "Upload anh thanh cong",
        "filename": filename,
        "filepath": filepath,
        "url": f"/uploads/phan_anh/{filename}"
    }


# ============================================================================
# IMPORT EXCEL/CSV
# ============================================================================
# Ánh xạ tên cột tiếng Việt/tiếng Anh -> cột DB cho bảng quan_trac_moi_truong
COT_QUAN_TRAC = {
    'diem_xa_id': ['diem_xa_id', 'diem_xa', 'id_diem'],
    'thoi_gian_do': ['thoi_gian_do', 'thoi gian do', 'ngay', 'thoi_gian', 'datetime'],
    'ph': ['ph', 'pH'],
    'bod5': ['bod5', 'bod_5', 'BOD5'],
    'cod': ['cod', 'COD'],
    'tss': ['tss', 'TSS', 'ss'],
    'nh4_plus': ['nh4_plus', 'amoni', 'nh4', 'NH4+'],
    'ghi_chu': ['ghi_chu', 'ghichu', 'ghi chú'],
}


def _map_cot(df: pd.DataFrame, bang_cot: dict) -> pd.DataFrame:
    """Chuẩn hóa tên cột file import về tên cột DB"""
    rename = {}
    for chuan, aliases in bang_cot.items():
        for col in df.columns:
            if str(col).strip().lower() in [a.lower() for a in aliases]:
                rename[col] = chuan
                break
    return df.rename(columns=rename)


@router.post("/import/quan-trac")
async def import_quan_trac_file(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    _: NguoiDung = Depends(yeu_cau_vai_tro('ROLE_ADMIN', 'ROLE_INSPECTOR'))
):
    """
    Import kết quả quan trắc từ file Excel (.xlsx) hoặc CSV.
    Cột bắt buộc: diem_xa_id, thoi_gian_do. Tự động đối chiếu QCVN khi lưu.
    """
    ten_file = file.filename or ''
    content = await file.read()
    if len(content) > 20 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File vuot qua 20MB")

    try:
        if ten_file.lower().endswith(('.xlsx', '.xls')):
            df = pd.read_excel(io.BytesIO(content))
        elif ten_file.lower().endswith('.csv'):
            df = pd.read_csv(io.BytesIO(content))
        else:
            raise HTTPException(status_code=400, detail="Chi ho tro file .xlsx hoac .csv")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Khong doc duoc file: {e}")

    df = _map_cot(df, COT_QUAN_TRAC)

    thieu = [c for c in ('diem_xa_id', 'thoi_gian_do') if c not in df.columns]
    if thieu:
        raise HTTPException(status_code=400,
                            detail=f"File thieu cot bat buoc: {thieu}")

    so_luong = 0
    loi = []
    for idx, row in df.iterrows():
        try:
            diem_id = int(row['diem_xa_id'])
            thoi_gian = pd.to_datetime(row['thoi_gian_do'])
        except Exception:
            loi.append(f"Dong {idx + 2}: sai dinh dang diem_xa_id/thoi_gian_do")
            continue

        diem = db.query(DiemXaThai).filter(DiemXaThai.id == diem_id).first()
        if not diem:
            loi.append(f"Dong {idx + 2}: diem_xa_id {diem_id} khong ton tai")
            continue

        do_duoc = {}
        for cs in CHI_SO_QUAN_TRAC:
            v = row.get(cs)
            do_duoc[cs] = float(v) if pd.notna(v) else None

        # Tự động đối chiếu QCVN
        qcvn = diem.qcvn_ap_dung or 'QCVN_40:2011'
        kq = doi_chieu_tat_ca_chi_so(
            do_duoc, diem.luu_luong_tiep_nhan, diem.luu_luong_thiet_ke, qcvn
        )

        db_qt = QuanTracMoiTruong(
            diem_xa_id=diem_id,
            thoi_gian_do=thoi_gian.to_pydatetime(),
            ph=do_duoc['ph'], bod5=do_duoc['bod5'], cod=do_duoc['cod'],
            tss=do_duoc['tss'], nh4_plus=do_duoc['nh4_plus'],
            trang_thai_qcvn=kq['trang_thai_tong'],
            ghi_chu=str(row.get('ghi_chu')) if pd.notna(row.get('ghi_chu')) else None
        )
        db.add(db_qt)
        so_luong += 1

    try:
        db.commit()
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Loi luu du lieu: {e}")

    return {
        "message": f"Import thanh cong {so_luong} ban ghi",
        "so_luong": so_luong,
        "loi": loi[:20]  # Tối đa 20 lỗi đầu
    }


COT_CO_SO = {
    'ten_co_so': ['ten_co_so', 'ten co so', 'ten', 'doanh_nghiep'],
    'ma_so_thue': ['ma_so_thue', 'mst', 'tax'],
    'loai_hinh_sx': ['loai_hinh_sx', 'loai hinh', 'nganh'],
    'giay_phep': ['giay_phep', 'giay phep'],
    'cong_nghe_xu_ly': ['cong_nghe_xu_ly', 'cong nghe'],
    'dia_chi': ['dia_chi', 'dia chi', 'address'],
    'quan_huyen_id': ['quan_huyen_id', 'quan_id'],
    'lon': ['lon', 'lng', 'kinh_do', 'longitude'],
    'lat': ['lat', 'vi_do', 'latitude'],
}


@router.post("/import/co-so")
async def import_co_so_file(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    _: NguoiDung = Depends(yeu_cau_vai_tro('ROLE_ADMIN', 'ROLE_INSPECTOR'))
):
    """Import danh mục cơ sở xả thải từ Excel/CSV."""
    ten_file = file.filename or ''
    content = await file.read()
    try:
        if ten_file.lower().endswith(('.xlsx', '.xls')):
            df = pd.read_excel(io.BytesIO(content))
        elif ten_file.lower().endswith('.csv'):
            df = pd.read_csv(io.BytesIO(content))
        else:
            raise HTTPException(status_code=400, detail="Chi ho tro file .xlsx hoac .csv")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Khong doc duoc file: {e}")

    df = _map_cot(df, COT_CO_SO)
    if 'ten_co_so' not in df.columns:
        raise HTTPException(status_code=400, detail="Thieu cot ten_co_so")

    so_luong = 0
    for _, row in df.iterrows():
        ten = str(row.get('ten_co_so') or '').strip()
        if not ten:
            continue
        co_so = CoSoXaThai(
            ten_co_so=ten,
            ma_so_thue=str(row['ma_so_thue']) if pd.notna(row.get('ma_so_thue')) else None,
            loai_hinh_sx=str(row['loai_hinh_sx']) if pd.notna(row.get('loai_hinh_sx')) else None,
            giay_phep=str(row['giay_phep']) if pd.notna(row.get('giay_phep')) else None,
            cong_nghe_xu_ly=str(row['cong_nghe_xu_ly']) if pd.notna(row.get('cong_nghe_xu_ly')) else None,
            dia_chi=str(row['dia_chi']) if pd.notna(row.get('dia_chi')) else None,
            quan_huyen_id=int(row['quan_huyen_id']) if pd.notna(row.get('quan_huyen_id')) else None,
        )
        if pd.notna(row.get('lon')) and pd.notna(row.get('lat')):
            co_so.geom = ST_SetSRID(ST_MakePoint(float(row['lon']), float(row['lat'])), 4326)
        db.add(co_so)
        so_luong += 1
    db.commit()
    return {"message": f"Import thanh cong {so_luong} co so", "so_luong": so_luong}


# ============================================================================
# EXPORT GEOJSON / SHAPEFILE
# ============================================================================
BANG_HO_TRO_XUAT = {
    'diem-xa-thai': 'diem_xa_thai',
    'quan-huyen': 'quan_huyen',
    'phuong-xa': 'phuong_xa',
    'co-so-xa-thai': 'co_so_xa_thai',
    'song-rach': 'song_rach',
    'phan-anh': 'phan_anh_cong_dong',
}


@router.get("/export/geojson/{ten_bang}")
async def export_geojson(
    ten_bang: str,
    db: Session = Depends(get_db)
):
    """Xuất bảng không gian ra GeoJSON (FeatureCollection)"""
    if ten_bang not in BANG_HO_TRO_XUAT:
        raise HTTPException(status_code=400,
                            detail=f"Bang khong ho tro. Chon: {list(BANG_HO_TRO_XUAT)}")

    table_name = BANG_HO_TRO_XUAT[ten_bang]
    rows = db.execute(text(f"""
        SELECT ST_AsGeoJSON(geom) AS geojson, *
        FROM {table_name}
        WHERE geom IS NOT NULL
    """)).fetchall()

    features = []
    for r in rows:
        mapping = r._mapping
        geojson = json.loads(mapping['geojson'])
        props = {k: v for k, v in mapping.items()
                 if k not in ('geojson', 'geom')}
        features.append({"type": "Feature", "geometry": geojson, "properties": props})

    return {"type": "FeatureCollection", "features": features}


@router.get("/export/shapefile/{ten_bang}")
async def export_shapefile(
    ten_bang: str,
    db: Session = Depends(get_db)
):
    """Xuất bảng không gian ra Shapefile (nén zip: .shp/.shx/.dbf/.prj)"""
    if ten_bang not in BANG_HO_TRO_XUAT:
        raise HTTPException(status_code=400,
                            detail=f"Bang khong ho tro. Chon: {list(BANG_HO_TRO_XUAT)}")

    table_name = BANG_HO_TRO_XUAT[ten_bang]

    try:
        import geopandas as gpd
        import tempfile, shutil
        from sqlalchemy import create_engine
        from app.config import settings

        engine = create_engine(settings.DATABASE_URL)
        gdf = gpd.read_postgis(
            f"SELECT * FROM {table_name} WHERE geom IS NOT NULL",
            engine, geom_col='geom'
        )
        engine.dispose()

        if gdf.empty:
            raise HTTPException(status_code=404, detail="Khong co du lieu hinh hoc")

        # Ghi shapefile ra thư mục tạm rồi nén zip trong bộ nhớ
        tmpdir = tempfile.mkdtemp()
        buffer = io.BytesIO()
        try:
            shp_base = os.path.join(tmpdir, ten_bang)
            gdf.to_file(shp_base, driver='ESRI Shapefile', encoding='utf-8')
            with zipfile.ZipFile(buffer, 'w', zipfile.ZIP_DEFLATED) as zf:
                for fname in os.listdir(tmpdir):
                    zf.write(os.path.join(tmpdir, fname), fname)
        finally:
            shutil.rmtree(tmpdir, ignore_errors=True)

        buffer.seek(0)
        return StreamingResponse(
            buffer,
            media_type='application/zip',
            headers={'Content-Disposition': f'attachment; filename="{ten_bang}.zip"'}
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Loi xuat shapefile: {e}")


@router.get("/export/csv/{ten_bang}")
async def export_csv(
    ten_bang: str,
    db: Session = Depends(get_db)
):
    """Xuất dữ liệu bảng ra file CSV kèm UTF-8 BOM để Excel mở tiếng Việt không bị lỗi font"""
    if ten_bang not in BANG_HO_TRO_XUAT:
        raise HTTPException(status_code=400,
                            detail=f"Bang khong ho tro. Chon: {list(BANG_HO_TRO_XUAT)}")

    table_name = BANG_HO_TRO_XUAT[ten_bang]
    try:
        # Lấy dữ liệu và toạ độ WKT
        rows = db.execute(text(f"""
            SELECT *,
                   CASE WHEN geom IS NOT NULL THEN ST_AsText(geom) ELSE NULL END AS toa_do_wkt,
                   CASE WHEN ST_GeometryType(geom) = 'ST_Point' THEN ST_X(geom) ELSE NULL END AS kinh_do,
                   CASE WHEN ST_GeometryType(geom) = 'ST_Point' THEN ST_Y(geom) ELSE NULL END AS vi_do
            FROM {table_name}
        """)).fetchall()

        if not rows:
            raise HTTPException(status_code=404, detail="Khong co du lieu de xuat CSV")

        # Chuyển đổi sang DataFrame bỏ cột nhị phân geom
        data = []
        for r in rows:
            m = dict(r._mapping)
            if 'geom' in m:
                del m['geom']
            data.append(m)

        df = pd.DataFrame(data)
        buffer = io.BytesIO()
        # Thêm BOM UTF-8 để Microsoft Excel mở trực tiếp hiển thị dấu tiếng Việt hoàn hảo
        buffer.write(b'\xef\xbb\xbf')
        buffer.write(df.to_csv(index=False).encode('utf-8'))
        buffer.seek(0)

        return StreamingResponse(
            buffer,
            media_type='text/csv; charset=utf-8-sig',
            headers={'Content-Disposition': f'attachment; filename="{ten_bang}.csv"'}
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Loi xuat CSV: {e}")


@router.get("/export/quan-trac")
async def export_quan_trac_excel(
    diem_xa_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    """Xuất toàn bộ (hoặc theo điểm) kết quả quan trắc ra Excel."""
    query = db.query(QuanTracMoiTruong)
    if diem_xa_id:
        query = query.filter(QuanTracMoiTruong.diem_xa_id == diem_xa_id)
    rows = query.order_by(QuanTracMoiTruong.thoi_gian_do.desc()).all()
    df = pd.DataFrame([{
        "id": r.id,
        "diem_xa_id": r.diem_xa_id,
        "thoi_gian_do": r.thoi_gian_do.strftime('%Y-%m-%d %H:%M:%S') if r.thoi_gian_do else '',
        "ph": r.ph,
        "bod5": r.bod5,
        "cod": r.cod,
        "tss": r.tss,
        "nh4_plus": r.nh4_plus,
        "trang_thai_qcvn": r.trang_thai_qcvn,
        "ghi_chu": r.ghi_chu,
    } for r in rows])
    buffer = io.BytesIO()
    df.to_excel(buffer, index=False)
    buffer.seek(0)
    return StreamingResponse(
        buffer,
        media_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        headers={'Content-Disposition': 'attachment; filename="quan_trac.xlsx"'}
    )


@router.get("/heatmap")
async def heatmap_diem_xa(
    db: Session = Depends(get_db)
):
    """Điểm nhiệt theo mức độ vi phạm QCVN mới nhất (dùng vẽ heatmap)."""
    rows = db.execute(text("""
        WITH latest AS (
            SELECT DISTINCT ON (diem_xa_id) diem_xa_id, trang_thai_qcvn, cod, bod5
            FROM quan_trac_moi_truong
            ORDER BY diem_xa_id, thoi_gian_do DESC
        )
        SELECT ST_Y(d.geom) AS lat, ST_X(d.geom) AS lng,
               COALESCE(l.trang_thai_qcvn, 'DAT') AS trang_thai,
               COALESCE(l.cod, 0) AS cod
        FROM diem_xa_thai d
        LEFT JOIN latest l ON l.diem_xa_id = d.id
        WHERE d.geom IS NOT NULL
    """)).fetchall()
    points = []
    for r in rows:
        w = 0.3
        if r.trang_thai == 'CANH_BAO':
            w = 0.65
        elif r.trang_thai == 'VI_PHAM':
            w = 1.0
        points.append({"lat": r.lat, "lng": r.lng, "weight": w, "cod": r.cod})
    return {"points": points}


@router.get("/mau-file/quan-trac")
async def mau_file_quan_trac():
    """Tải file mẫu Excel nhập quan trắc."""
    df = pd.DataFrame([{
        "diem_xa_id": 1,
        "thoi_gian_do": "2026-01-15 08:00:00",
        "ph": 7.2,
        "bod5": 28,
        "cod": 55,
        "tss": 40,
        "nh4_plus": 5,
        "ghi_chu": "Mau dinh ky"
    }])
    buffer = io.BytesIO()
    df.to_excel(buffer, index=False)
    buffer.seek(0)
    return StreamingResponse(
        buffer,
        media_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        headers={'Content-Disposition': 'attachment; filename="mau_quan_trac.xlsx"'}
    )


@router.get("/mau-file/co-so")
async def mau_file_co_so():
    df = pd.DataFrame([{
        "ten_co_so": "Cong ty TNHH Mau",
        "ma_so_thue": "0300000000",
        "loai_hinh_sx": "Det nhuom",
        "giay_phep": "GP-001",
        "cong_nghe_xu_ly": "Sinh hoc AAO",
        "dia_chi": "Quan 7, TP.HCM",
        "quan_huyen_id": 1,
        "lon": 106.72,
        "lat": 10.73,
    }])
    buffer = io.BytesIO()
    df.to_excel(buffer, index=False)
    buffer.seek(0)
    return StreamingResponse(
        buffer,
        media_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        headers={'Content-Disposition': 'attachment; filename="mau_co_so.xlsx"'}
    )


# ============================================================================
# ENDPOINT: HEALTH CHECK
# ============================================================================
@router.get("/health")
async def health_check():
    """Kiểm tra sức khỏe hệ thống"""
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
        "version": "1.0.0"
    }
