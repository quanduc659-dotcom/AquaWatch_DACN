import json
from datetime import datetime, timedelta
from typing import List, Optional

import bcrypt
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from jose import JWTError, jwt
from sqlalchemy import func, text
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.models.models import (
    QuanHuyen, PhuongXa, SongRach, CoSoXaThai, DiemXaThai, QuanTracMoiTruong,
    PhanAnhCongDong, NDWITheoThang, NguoiDung, ThongBao
)
from app.schemas.schemas import (
    QuanHuyenResponse, PhuongXaResponse, DiemXaThaiCreate, DiemXaThaiResponse,
    DiemXaThaiUpdate, CoSoXaThaiCreate, CoSoXaThaiResponse, CoSoXaThaiUpdate,
    SongRachResponse, QuanTracMoiTruongCreate, QuanTracMoiTruongResponse,
    PhanAnhCongDongCreate, PhanAnhCongDongResponse, PhanAnhCapNhatTrangThai,
    NDWITheoThangResponse, NguoiDungCreate, NguoiDungResponse, NguoiDungUpdate,
    LoginRequest, TokenResponse
)
from geoalchemy2.functions import ST_MakePoint, ST_SetSRID

router = APIRouter()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")
oauth2_scheme_optional = OAuth2PasswordBearer(tokenUrl="/api/auth/login", auto_error=False)

# ============================================================================
# AUTH: JWT + RBAC
# ============================================================================
def tao_token_jwt(nguoi_dung: NguoiDung) -> str:
    het_han = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    payload = {
        "sub": str(nguoi_dung.id),
        "ten_dang_nhap": nguoi_dung.ten_dang_nhap,
        "vai_tro": nguoi_dung.vai_tro,
        "exp": het_han,
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def lay_nguoi_dung_hien_tai(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
) -> NguoiDung:
    loi = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Xac thuc that bai",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id = int(payload.get("sub"))
    except (JWTError, ValueError, TypeError):
        raise loi
    nguoi_dung = db.query(NguoiDung).filter(NguoiDung.id == user_id).first()
    if not nguoi_dung or nguoi_dung.trang_thai != 'hoat_dong':
        raise loi
    return nguoi_dung


def yeu_cau_vai_tro(*vai_tro: str):
    """Dependency factory: chỉ cho phép vai trò nhất định (RBAC)."""
    def kiem_tra(nguoi_dung: NguoiDung = Depends(lay_nguoi_dung_hien_tai)) -> NguoiDung:
        if nguoi_dung.vai_tro not in vai_tro:
            raise HTTPException(status_code=403, detail="Khong co quyen truy cap")
        return nguoi_dung
    return kiem_tra


def lay_nguoi_dung_tuy_chon(
    token: Optional[str] = Depends(oauth2_scheme_optional),
    db: Session = Depends(get_db)
) -> Optional[NguoiDung]:
    """Lấy user hiện tại nếu có JWT hợp lệ, ngược lại trả None (cho endpoint công khai)."""
    if not token:
        return None
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id = int(payload.get("sub"))
    except (JWTError, ValueError, TypeError):
        return None
    nguoi_dung = db.query(NguoiDung).filter(NguoiDung.id == user_id).first()
    if not nguoi_dung or nguoi_dung.trang_thai != 'hoat_dong':
        return None
    return nguoi_dung


def tao_thong_bao(
    db: Session,
    tieu_de: str,
    noi_dung: str,
    loai: str = 'TIEN_DO',
    vai_tro_nhan: Optional[str] = None,
    nguoi_nhan_id: Optional[int] = None,
    lien_ket: Optional[str] = None,
):
    """Tạo bản ghi thông báo theo vai trò hoặc người dùng cụ thể (không tự commit)."""
    tb = ThongBao(
        tieu_de=tieu_de,
        noi_dung=noi_dung,
        loai=loai,
        vai_tro_nhan=vai_tro_nhan,
        nguoi_nhan_id=nguoi_nhan_id,
        lien_ket=lien_ket,
    )
    db.add(tb)
    return tb


# ============================================================================
# ENDPOINT: AUTH
# ============================================================================
@router.post("/auth/login", response_model=TokenResponse)
async def dang_nhap(request: LoginRequest, db: Session = Depends(get_db)):
    """Đăng nhập lấy JWT token (username + password bcrypt)"""
    nguoi_dung = db.query(NguoiDung).filter(
        NguoiDung.ten_dang_nhap == request.ten_dang_nhap
    ).first()

    if not nguoi_dung:
        raise HTTPException(status_code=401, detail="Sai ten dang nhap hoac mat khau")

    try:
        hop_le = bcrypt.checkpw(
            request.mat_khau.encode('utf-8'),
            nguoi_dung.mat_khau_hash.encode('utf-8')
        )
    except ValueError:
        hop_le = False

    if not hop_le:
        raise HTTPException(status_code=401, detail="Sai ten dang nhap hoac mat khau")
    if nguoi_dung.trang_thai != 'hoat_dong':
        raise HTTPException(status_code=403, detail="Tai khoan khong hoat dong")

    nguoi_dung.lan_dang_nhap_cuoi = datetime.utcnow()
    db.commit()

    return TokenResponse(
        access_token=tao_token_jwt(nguoi_dung),
        vai_tro=nguoi_dung.vai_tro,
        user_id=nguoi_dung.id,
        ho_ten=nguoi_dung.ho_ten,
    )


@router.post("/auth/register", response_model=TokenResponse)
async def dang_ky(request: NguoiDungCreate, db: Session = Depends(get_db)):
    """Người dân tự đăng ký tài khoản ROLE_CITIZEN."""
    if db.query(NguoiDung).filter(NguoiDung.ten_dang_nhap == request.ten_dang_nhap).first():
        raise HTTPException(status_code=400, detail="Ten dang nhap da ton tai")
    if request.email and db.query(NguoiDung).filter(NguoiDung.email == request.email).first():
        raise HTTPException(status_code=400, detail="Email da duoc su dung")

    mat_khau_hash = bcrypt.hashpw(
        request.mat_khau.encode('utf-8')[:72], bcrypt.gensalt()
    ).decode('utf-8')
    nguoi_dung = NguoiDung(
        **request.model_dump(exclude={'mat_khau', 'vai_tro'}),
        vai_tro='ROLE_CITIZEN',
        mat_khau_hash=mat_khau_hash,
    )
    db.add(nguoi_dung)
    db.commit()
    db.refresh(nguoi_dung)
    return TokenResponse(
        access_token=tao_token_jwt(nguoi_dung),
        vai_tro=nguoi_dung.vai_tro,
        user_id=nguoi_dung.id,
        ho_ten=nguoi_dung.ho_ten,
    )


@router.get("/auth/me", response_model=NguoiDungResponse)
async def thong_tin_toi(
    nguoi_dung: NguoiDung = Depends(lay_nguoi_dung_hien_tai),
    db: Session = Depends(get_db)
):
    """Thông tin người dùng hiện tại"""
    return nguoi_dung


# ============================================================================
# ENDPOINT: QUAN HUYEN
# ============================================================================
@router.get("/quan-huyen", response_model=List[QuanHuyenResponse])
async def lay_danh_sach_quan_huyen(db: Session = Depends(get_db)):
    """Lấy danh sách 22 quận/huyện/TP. Thủ Đức"""
    return db.query(QuanHuyen).all()


@router.get("/quan-huyen/{ma_quan}/geojson")
async def lay_geojson_quan_huyen(ma_quan: str, db: Session = Depends(get_db)):
    """Lấy GeoJSON ranh giới quận/huyện"""
    quan_huyen = db.query(QuanHuyen).filter(QuanHuyen.ma_quan == ma_quan).first()
    if not quan_huyen:
        raise HTTPException(status_code=404, detail="Quan/huyen khong ton tai")

    geojson_str = db.execute(
        text("SELECT ST_AsGeoJSON(geom) FROM quan_huyen WHERE id = :id"),
        {"id": quan_huyen.id}
    ).scalar()

    return {
        "type": "Feature",
        "geometry": json.loads(geojson_str) if geojson_str else None,
        "properties": {"ma": quan_huyen.ma_quan, "ten": quan_huyen.ten_quan}
    }


@router.get("/quan-huyen/geojson/all")
async def lay_geojson_tat_ca_quan_huyen(db: Session = Depends(get_db)):
    """Lấy GeoJSON FeatureCollection tất cả ranh giới quận/huyện"""
    features = []
    for qh in db.query(QuanHuyen).all():
        geojson_str = db.execute(
            text("SELECT ST_AsGeoJSON(geom) FROM quan_huyen WHERE id = :id"),
            {"id": qh.id}
        ).scalar()
        features.append({
            "type": "Feature",
            "geometry": json.loads(geojson_str) if geojson_str else None,
            "properties": {"ma": qh.ma_quan, "ten": qh.ten_quan}
        })
    return {"type": "FeatureCollection", "features": features}


# ============================================================================
# ENDPOINT: PHUONG/XA (ranh giới cấp xã - 312 đơn vị)
# ============================================================================
@router.get("/phuong-xa", response_model=List[PhuongXaResponse])
async def lay_danh_sach_phuong_xa(
    ma_huyen: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Lấy danh sách phường/xã/thị trấn, lọc theo mã huyện nếu cần"""
    query = db.query(PhuongXa)
    if ma_huyen:
        query = query.filter(PhuongXa.ma_huyen == ma_huyen)
    return query.order_by(PhuongXa.ten_xa).all()


@router.get("/phuong-xa/geojson")
async def lay_geojson_phuong_xa(
    ma_huyen: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Lấy GeoJSON FeatureCollection ranh giới phường/xã"""
    query = db.query(PhuongXa)
    if ma_huyen:
        query = query.filter(PhuongXa.ma_huyen == ma_huyen)

    features = []
    for px in query.all():
        geojson_str = db.execute(
            text("SELECT ST_AsGeoJSON(geom) FROM phuong_xa WHERE id = :id"),
            {"id": px.id}
        ).scalar()
        if not geojson_str:
            continue
        features.append({
            "type": "Feature",
            "geometry": json.loads(geojson_str),
            "properties": {
                "id": px.id,
                "ma_xa": px.ma_xa,
                "ten": px.ten_xa,
                "loai": px.loai,
                "ma_huyen": px.ma_huyen,
                "ten_huyen": px.ten_huyen
            }
        })
    return {"type": "FeatureCollection", "features": features}


# ============================================================================
# ENDPOINT: SONG RACH
# ============================================================================
@router.get("/song-rach", response_model=List[SongRachResponse])
async def lay_danh_sach_song_rach(db: Session = Depends(get_db)):
    """Lấy danh sách sông rạch"""
    return db.query(SongRach).all()


@router.get("/song-rach/geojson")
async def lay_geojson_song_rach(db: Session = Depends(get_db)):
    """Lấy GeoJSON mạng lưới sông rạch - optimized single query"""
    rows = db.execute(text("""
        SELECT id, ten, loai, do_dai_km,
               ST_AsGeoJSON(ST_SimplifyPreserveTopology(geom, 0.00005)) AS geojson
        FROM song_rach
        WHERE geom IS NOT NULL
        ORDER BY
            CASE loai
                WHEN 'song_chinh' THEN 1
                WHEN 'kenh_noi_do' THEN 2
                WHEN 'kenh_chinh' THEN 3
                ELSE 4
            END
    """)).fetchall()

    features = []
    for row in rows:
        if not row.geojson:
            continue
        features.append({
            "type": "Feature",
            "geometry": json.loads(row.geojson),
            "properties": {
                "id": row.id,
                "ten": row.ten,
                "loai": row.loai,
                "do_dai_km": row.do_dai_km
            }
        })
    return {"type": "FeatureCollection", "features": features}


# ============================================================================
# ENDPOINT: CO SO XA THAI
# ============================================================================
def _gan_toa_do(db: Session, table_name: str, items):
    """Đọc tọa độ ST_X/ST_Y từ PostGIS geom và gắn thuộc tính lon/lat cho danh sách model."""
    rows = db.execute(
        text(f"SELECT id, ST_X(geom) AS lon, ST_Y(geom) AS lat FROM {table_name} WHERE geom IS NOT NULL")
    ).fetchall()
    coord_map = {r.id: (r.lon, r.lat) for r in rows}

    # Fallback cho co_so_xa_thai nếu geom chưa gán: lấy theo điểm xả đầu tiên hoặc tâm quận/huyện
    fallback_diem = {}
    fallback_qh = {}
    if table_name == "co_so_xa_thai":
        d_rows = db.execute(
            text("SELECT DISTINCT ON (ma_co_so) ma_co_so, ST_X(geom) AS lon, ST_Y(geom) AS lat FROM diem_xa_thai WHERE geom IS NOT NULL AND ma_co_so IS NOT NULL ORDER BY ma_co_so, id")
        ).fetchall()
        fallback_diem = {r.ma_co_so: (r.lon, r.lat) for r in d_rows}
        q_rows = db.execute(
            text("SELECT id, ST_X(ST_Centroid(geom)) AS lon, ST_Y(ST_Centroid(geom)) AS lat FROM quan_huyen WHERE geom IS NOT NULL")
        ).fetchall()
        fallback_qh = {r.id: (r.lon, r.lat) for r in q_rows}

    for item in items:
        lon_lat = coord_map.get(item.id)
        if not lon_lat and table_name == "co_so_xa_thai":
            lon_lat = fallback_diem.get(item.id) or fallback_qh.get(getattr(item, 'quan_huyen_id', None))
        item.lon = round(lon_lat[0], 6) if lon_lat and lon_lat[0] is not None else None
        item.lat = round(lon_lat[1], 6) if lon_lat and lon_lat[1] is not None else None
    return items


@router.get("/co-so-xa-thai", response_model=List[CoSoXaThaiResponse])
async def lay_danh_sach_co_so(
    quan_huyen_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    """Lấy danh sách cơ sở xả thải (mới nhất lên đầu)"""
    query = db.query(CoSoXaThai)
    if quan_huyen_id:
        query = query.filter(CoSoXaThai.quan_huyen_id == quan_huyen_id)
    items = query.order_by(CoSoXaThai.created_at.desc(), CoSoXaThai.id.desc()).all()
    return _gan_toa_do(db, "co_so_xa_thai", items)


@router.post("/co-so-xa-thai", response_model=CoSoXaThaiResponse)
async def tao_co_so(
    co_so: CoSoXaThaiCreate,
    db: Session = Depends(get_db),
    _: NguoiDung = Depends(yeu_cau_vai_tro('ROLE_ADMIN', 'ROLE_INSPECTOR'))
):
    """Tạo cơ sở xả thải mới (bắt buộc đầy đủ thông tin hành chính & quận/huyện hợp lệ)"""
    data = co_so.model_dump()
    for field in ('ten_co_so', 'ma_so_thue', 'loai_hinh_sx', 'giay_phep', 'dia_chi'):
        val = (data.get(field) or '').strip()
        if not val:
            raise HTTPException(status_code=400, detail=f"Trường {field} không được để trống")
        data[field] = val

    qh = db.query(QuanHuyen).filter(QuanHuyen.id == co_so.quan_huyen_id).first()
    if not qh:
        raise HTTPException(
            status_code=400,
            detail=f"Quận/Huyện ID={co_so.quan_huyen_id} không tồn tại trong hệ thống"
        )

    try:
        lon = data.pop('lon', None)
        lat = data.pop('lat', None)
        db_co_so = CoSoXaThai(**data)
        if lon is not None and lat is not None:
            db_co_so.geom = ST_SetSRID(ST_MakePoint(lon, lat), 4326)
        db.add(db_co_so)
        db.flush()
        for role in ('ROLE_ADMIN', 'ROLE_INSPECTOR'):
            tao_thong_bao(
                db,
                tieu_de=f"Thêm cơ sở xả thải mới: {db_co_so.ten_co_so}",
                noi_dung=f"Cơ sở #{db_co_so.id} ({db_co_so.loai_hinh_sx}) vừa được thêm vào hệ thống.",
                loai='HE_THONG',
                vai_tro_nhan=role,
                lien_ket='/du-lieu',
            )
        db.commit()
        db.refresh(db_co_so)
        return _gan_toa_do(db, "co_so_xa_thai", [db_co_so])[0]
    except Exception as exc:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Không thể thêm cơ sở: {str(exc)}")


@router.put("/co-so-xa-thai/{co_so_id}", response_model=CoSoXaThaiResponse)
async def cap_nhat_co_so(
    co_so_id: int,
    payload: CoSoXaThaiUpdate,
    db: Session = Depends(get_db),
    _: NguoiDung = Depends(yeu_cau_vai_tro('ROLE_ADMIN', 'ROLE_INSPECTOR'))
):
    co_so = db.query(CoSoXaThai).filter(CoSoXaThai.id == co_so_id).first()
    if not co_so:
        raise HTTPException(status_code=404, detail="Co so khong ton tai")
    data = payload.model_dump(exclude_unset=True, exclude={'lon', 'lat'})
    for k, v in data.items():
        setattr(co_so, k, v)
    if payload.lon is not None and payload.lat is not None:
        co_so.geom = ST_SetSRID(ST_MakePoint(payload.lon, payload.lat), 4326)
    if payload.trang_thai in ('dong_cua', 'dinh_chi', 'tam_dung', 'hoat_dong'):
        for d in co_so.diem_xa_thai:
            d.trang_thai = payload.trang_thai
    db.commit()
    db.refresh(co_so)
    return _gan_toa_do(db, "co_so_xa_thai", [co_so])[0]


@router.delete("/co-so-xa-thai/{co_so_id}")
async def xoa_co_so(
    co_so_id: int,
    db: Session = Depends(get_db),
    _: NguoiDung = Depends(yeu_cau_vai_tro('ROLE_ADMIN', 'ROLE_INSPECTOR'))
):
    co_so = db.query(CoSoXaThai).filter(CoSoXaThai.id == co_so_id).first()
    if not co_so:
        raise HTTPException(status_code=404, detail="Co so khong ton tai")
    db.delete(co_so)
    db.commit()
    return {"message": "Da xoa co so"}


@router.patch("/co-so-xa-thai/{co_so_id}/trang-thai")
async def cap_nhat_trang_thai_co_so(
    co_so_id: int,
    trang_thai: str,
    db: Session = Depends(get_db),
    _: NguoiDung = Depends(yeu_cau_vai_tro('ROLE_ADMIN', 'ROLE_INSPECTOR'))
):
    """Cap nhat nhanh trang thai (hoat_dong | tam_dung | dong_cua) hoac khoi phuc"""
    co_so = db.query(CoSoXaThai).filter(CoSoXaThai.id == co_so_id).first()
    if not co_so:
        raise HTTPException(status_code=404, detail="Co so khong ton tai")
    co_so.trang_thai = trang_thai
    if trang_thai in ('dong_cua', 'dinh_chi', 'tam_dung', 'hoat_dong'):
        for d in co_so.diem_xa_thai:
            d.trang_thai = trang_thai
    for role in ('ROLE_ADMIN', 'ROLE_INSPECTOR'):
        tao_thong_bao(
            db,
            tieu_de=f"Cập nhật trạng thái cơ sở: {co_so.ten_co_so}",
            noi_dung=f"Trạng thái hoạt động đã chuyển sang '{trang_thai}'.",
            loai='HE_THONG',
            vai_tro_nhan=role,
            lien_ket='/du-lieu',
        )
    db.commit()
    db.refresh(co_so)
    return _gan_toa_do(db, "co_so_xa_thai", [co_so])[0]


# ============================================================================
# ENDPOINT: DIEM XA THAI
# ============================================================================
@router.get("/diem-xa-thai", response_model=List[DiemXaThaiResponse])
async def lay_danh_sach_diem_xa_thai(
    quan_huyen_id: Optional[int] = None,
    qcvn: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Lấy danh sách điểm xả thải (mới nhất lên đầu)"""
    query = db.query(DiemXaThai)
    if quan_huyen_id:
        query = query.join(CoSoXaThai).filter(CoSoXaThai.quan_huyen_id == quan_huyen_id)
    if qcvn:
        query = query.filter(DiemXaThai.qcvn_ap_dung == qcvn)
    items = query.order_by(DiemXaThai.created_at.desc(), DiemXaThai.id.desc()).all()
    return _gan_toa_do(db, "diem_xa_thai", items)


@router.get("/diem-xa-thai/geojson")
async def lay_geojson_diem_xa_thai(
    quan_huyen_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    """Lấy GeoJSON các điểm xả thải kèm thông số quan trắc mới nhất."""
    query = db.query(DiemXaThai)
    if quan_huyen_id:
        query = query.join(CoSoXaThai).filter(CoSoXaThai.quan_huyen_id == quan_huyen_id)

    # Subquery: bản ghi quan trắc mới nhất của mỗi điểm xả
    sub = db.query(
        QuanTracMoiTruong.diem_xa_id,
        QuanTracMoiTruong.trang_thai_qcvn,
        QuanTracMoiTruong.ph,
        QuanTracMoiTruong.bod5,
        QuanTracMoiTruong.cod,
        QuanTracMoiTruong.tss,
        QuanTracMoiTruong.nh4_plus,
        QuanTracMoiTruong.thoi_gian_do,
        func.row_number().over(
            partition_by=QuanTracMoiTruong.diem_xa_id,
            order_by=QuanTracMoiTruong.thoi_gian_do.desc()
        ).label('rn')
    ).subquery()
    trang_thai_moi = db.query(sub).filter(sub.c.rn == 1).all()
    qt_map = {r.diem_xa_id: r for r in trang_thai_moi}

    features = []
    for diem in query.all():
        geom_str = db.execute(
            text("SELECT ST_AsGeoJSON(geom) FROM diem_xa_thai WHERE id = :id"),
            {"id": diem.id}
        ).scalar()

        if not geom_str:
            continue  # Bỏ qua điểm chưa có tọa độ

        latest = qt_map.get(diem.id)
        features.append({
            "type": "Feature",
            "geometry": json.loads(geom_str),
            "properties": {
                "id": diem.id,
                "ma_co_so": diem.ma_co_so,
                "ten": diem.ten_diem_xa,
                "co_so": diem.co_so.ten_co_so if diem.co_so else None,
                "luu_luong_thiet_ke": diem.luu_luong_thiet_ke,
                "nguon_tiep_nhan": diem.nguon_tiep_nhan,
                "qcvn_ap_dung": diem.qcvn_ap_dung,
                "trang_thai": diem.trang_thai,
                "co_so_trang_thai": diem.co_so.trang_thai if diem.co_so else 'hoat_dong',
                "trang_thai_qcvn": latest.trang_thai_qcvn if latest else 'CHUA_QUAN_TRAC',
                "latest_qt": {
                    "ph": latest.ph,
                    "bod5": latest.bod5,
                    "cod": latest.cod,
                    "tss": latest.tss,
                    "nh4_plus": latest.nh4_plus,
                    "thoi_gian_do": latest.thoi_gian_do.isoformat() if latest.thoi_gian_do else None,
                } if latest else None,
            }
        })

    return {"type": "FeatureCollection", "features": features}


@router.get("/diem-xa-thai/{diem_id}", response_model=DiemXaThaiResponse)
async def lay_chi_tiet_diem_xa_thai(diem_id: int, db: Session = Depends(get_db)):
    """Lấy chi tiết một điểm xả thải"""
    diem = db.query(DiemXaThai).filter(DiemXaThai.id == diem_id).first()
    if not diem:
        raise HTTPException(status_code=404, detail="Diem xa thai khong ton tai")
    return diem


@router.post("/diem-xa-thai", response_model=DiemXaThaiResponse)
async def tao_diem_xa_thai(
    diem: DiemXaThaiCreate,
    db: Session = Depends(get_db),
    _: NguoiDung = Depends(yeu_cau_vai_tro('ROLE_ADMIN', 'ROLE_INSPECTOR'))
):
    """Tạo điểm xả thải mới (kèm tọa độ lon/lat -> geom Point 4326)"""
    data = diem.model_dump(exclude={'lon', 'lat'})
    db_diem = DiemXaThai(
        **data,
        geom=ST_SetSRID(ST_MakePoint(diem.lon, diem.lat), 4326)
    )
    db.add(db_diem)
    db.commit()
    db.refresh(db_diem)
    return db_diem


@router.put("/diem-xa-thai/{diem_id}", response_model=DiemXaThaiResponse)
async def cap_nhat_diem_xa_thai(
    diem_id: int,
    payload: DiemXaThaiUpdate,
    db: Session = Depends(get_db),
    _: NguoiDung = Depends(yeu_cau_vai_tro('ROLE_ADMIN', 'ROLE_INSPECTOR'))
):
    diem = db.query(DiemXaThai).filter(DiemXaThai.id == diem_id).first()
    if not diem:
        raise HTTPException(status_code=404, detail="Diem xa thai khong ton tai")
    data = payload.model_dump(exclude_unset=True, exclude={'lon', 'lat'})
    for k, v in data.items():
        setattr(diem, k, v)
    if payload.lon is not None and payload.lat is not None:
        diem.geom = ST_SetSRID(ST_MakePoint(payload.lon, payload.lat), 4326)
    db.commit()
    db.refresh(diem)
    return diem


@router.delete("/diem-xa-thai/{diem_id}")
async def xoa_diem_xa_thai(
    diem_id: int,
    db: Session = Depends(get_db),
    _: NguoiDung = Depends(yeu_cau_vai_tro('ROLE_ADMIN', 'ROLE_INSPECTOR'))
):
    diem = db.query(DiemXaThai).filter(DiemXaThai.id == diem_id).first()
    if not diem:
        raise HTTPException(status_code=404, detail="Diem xa thai khong ton tai")
    db.delete(diem)
    db.commit()
    return {"message": "Da xoa diem xa thai"}


@router.patch("/diem-xa-thai/{diem_id}/trang-thai")
async def cap_nhat_trang_thai_diem_xa_thai(
    diem_id: int,
    trang_thai: str,
    db: Session = Depends(get_db),
    _: NguoiDung = Depends(yeu_cau_vai_tro('ROLE_ADMIN', 'ROLE_INSPECTOR'))
):
    """Cap nhat nhanh trang thai hoac khoi phuc diem xa thai"""
    diem = db.query(DiemXaThai).filter(DiemXaThai.id == diem_id).first()
    if not diem:
        raise HTTPException(status_code=404, detail="Diem xa thai khong ton tai")
    diem.trang_thai = trang_thai
    db.commit()
    db.refresh(diem)
    return diem


# ============================================================================
# ENDPOINT: QUAN TRAC MOI TRUONG
# ============================================================================
@router.get("/quan-trac", response_model=List[QuanTracMoiTruongResponse])
async def lay_danh_sach_quan_trac(
    diem_xa_id: Optional[int] = None,
    tu_ngay: Optional[str] = None,
    den_ngay: Optional[str] = None,
    trang_thai: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Lấy danh sách kết quả quan trắc"""
    query = db.query(QuanTracMoiTruong)

    if diem_xa_id:
        query = query.filter(QuanTracMoiTruong.diem_xa_id == diem_xa_id)
    if tu_ngay:
        query = query.filter(QuanTracMoiTruong.thoi_gian_do >= tu_ngay)
    if den_ngay:
        query = query.filter(QuanTracMoiTruong.thoi_gian_do <= den_ngay)
    if trang_thai:
        query = query.filter(QuanTracMoiTruong.trang_thai_qcvn == trang_thai)

    return query.order_by(QuanTracMoiTruong.thoi_gian_do.desc()).all()


@router.post("/quan-trac", response_model=QuanTracMoiTruongResponse)
async def them_quan_trac(
    quan_trac: QuanTracMoiTruongCreate,
    db: Session = Depends(get_db),
    _: NguoiDung = Depends(yeu_cau_vai_tro('ROLE_ADMIN', 'ROLE_INSPECTOR'))
):
    """Thêm kết quả quan trắc mới (tự động đối chiếu QCVN)"""
    data = quan_trac.model_dump()
    db_qt = QuanTracMoiTruong(**data)
    db.add(db_qt)
    db.commit()
    db.refresh(db_qt)
    return db_qt


# ============================================================================
# ENDPOINT: PHAN ANH CONG DONG
# ============================================================================
@router.get("/phan-anh", response_model=List[PhanAnhCongDongResponse])
async def lay_danh_sach_phan_anh(
    trang_thai: Optional[str] = None,
    loai_phan_anh: Optional[str] = None,
    db: Session = Depends(get_db),
    nguoi_dung: Optional[NguoiDung] = Depends(lay_nguoi_dung_tuy_chon)
):
    """Lấy danh sách phản ánh. Khách/dân thường chỉ thấy phản ánh đã kiểm duyệt (hoặc của chính mình)."""
    query = db.query(PhanAnhCongDong)

    is_moderator = nguoi_dung and nguoi_dung.vai_tro in ('ROLE_ADMIN', 'ROLE_INSPECTOR')
    if not is_moderator:
        approved_states = ['tiep_nhan', 'phan_cong', 'xu_ly', 'dong']
        if nguoi_dung:
            query = query.filter(
                (PhanAnhCongDong.trang_thai.in_(approved_states)) |
                (PhanAnhCongDong.nguoi_dung_id == nguoi_dung.id)
            )
        else:
            query = query.filter(PhanAnhCongDong.trang_thai.in_(approved_states))

    if trang_thai:
        query = query.filter(PhanAnhCongDong.trang_thai == trang_thai)
    if loai_phan_anh:
        query = query.filter(PhanAnhCongDong.loai_phan_anh == loai_phan_anh)

    items = query.order_by(PhanAnhCongDong.thoi_gian.desc()).all()
    return _gan_toa_do(db, "phan_anh_cong_dong", items)


@router.post("/phan-anh", response_model=PhanAnhCongDongResponse)
async def gui_phan_anh(
    phan_anh: PhanAnhCongDongCreate,
    db: Session = Depends(get_db),
    nguoi_dung: Optional[NguoiDung] = Depends(lay_nguoi_dung_tuy_chon)
):
    """Gửi phản ánh mới từ người dân — mặc định trạng thái 'cho_duyet' để cán bộ kiểm duyệt chống tin giả."""
    noi_dung = (phan_anh.noi_dung or '').strip()
    if len(noi_dung) < 10:
        raise HTTPException(status_code=400, detail="Nội dung phản ánh cần mô tả tối thiểu 10 ký tự")

    data = phan_anh.model_dump(exclude={'lon', 'lat'})
    data['noi_dung'] = noi_dung
    db_phan_anh = PhanAnhCongDong(
        **data,
        nguoi_dung_id=nguoi_dung.id if nguoi_dung else None,
        trang_thai='cho_duyet',
        geom=ST_SetSRID(ST_MakePoint(phan_anh.lon, phan_anh.lat), 4326)
    )
    db.add(db_phan_anh)
    db.flush()
    for role in ('ROLE_ADMIN', 'ROLE_INSPECTOR'):
        tao_thong_bao(
            db,
            tieu_de=f"Phản ánh mới #{db_phan_anh.id} chờ kiểm duyệt",
            noi_dung=f"Từ {db_phan_anh.ten_nguoi_gui or 'Người dân'}: {noi_dung[:90]}",
            loai='PHAN_ANH',
            vai_tro_nhan=role,
            lien_ket='/van-hanh?tab=phan_anh',
        )
    if nguoi_dung:
        tao_thong_bao(
            db,
            tieu_de=f"Đã ghi nhận phản ánh #{db_phan_anh.id}",
            noi_dung="Hồ sơ của bạn đang ở trạng thái Chờ kiểm duyệt để cán bộ xác minh trước khi công khai.",
            loai='TIEN_DO',
            nguoi_nhan_id=nguoi_dung.id,
            lien_ket='/phan-anh?tab=list',
        )
    db.commit()
    db.refresh(db_phan_anh)
    return _gan_toa_do(db, "phan_anh_cong_dong", [db_phan_anh])[0]


@router.put("/phan-anh/{phan_anh_id}/trang-thai")
async def cap_nhat_trang_thai_phan_anh(
    phan_anh_id: int,
    cap_nhat: PhanAnhCapNhatTrangThai,
    db: Session = Depends(get_db),
    nguoi_dung: NguoiDung = Depends(yeu_cau_vai_tro('ROLE_ADMIN', 'ROLE_INSPECTOR'))
):
    """Cập nhật trạng thái kiểm duyệt & xử lý phản ánh (cho_duyet -> tiep_nhan / tu_choi -> phan_cong -> xu_ly -> dong)"""
    allowed = {'cho_duyet', 'tiep_nhan', 'phan_cong', 'xu_ly', 'dong', 'tu_choi'}
    if cap_nhat.trang_thai not in allowed:
        raise HTTPException(status_code=400, detail="Trạng thái phản ánh không hợp lệ")

    phan_anh = db.query(PhanAnhCongDong).filter(PhanAnhCongDong.id == phan_anh_id).first()
    if not phan_anh:
        raise HTTPException(status_code=404, detail="Phan anh khong ton tai")

    phan_anh.trang_thai = cap_nhat.trang_thai
    phan_anh.nguoi_xu_ly = cap_nhat.nguoi_xu_ly_id or nguoi_dung.id
    phan_anh.ket_qua_xu_ly = cap_nhat.ket_qua_xu_ly
    if cap_nhat.trang_thai in ('dong', 'tu_choi'):
        phan_anh.thoi_gian_xu_ly = datetime.utcnow()

    status_text = {
        'cho_duyet': 'Chờ kiểm duyệt',
        'tiep_nhan': 'Đã kiểm duyệt & tiếp nhận công khai',
        'phan_cong': 'Đã phân công cán bộ xử lý',
        'xu_ly': 'Đang xử lý hiện trường',
        'dong': 'Đã hoàn tất xử lý',
        'tu_choi': 'Đã từ chối (Thông tin chưa đủ căn cứ / không hợp lệ)',
    }.get(cap_nhat.trang_thai, cap_nhat.trang_thai)

    if phan_anh.nguoi_dung_id:
        tao_thong_bao(
            db,
            tieu_de=f"Tiến độ phản ánh #{phan_anh.id}: {status_text}",
            noi_dung=cap_nhat.ket_qua_xu_ly or f"Cán bộ {nguoi_dung.ho_ten or nguoi_dung.ten_dang_nhap} đã cập nhật trạng thái.",
            loai='VI_PHAM' if cap_nhat.trang_thai == 'tu_choi' else 'TIEN_DO',
            nguoi_nhan_id=phan_anh.nguoi_dung_id,
            lien_ket='/phan-anh?tab=list',
        )
    tao_thong_bao(
        db,
        tieu_de=f"Cập nhật phản ánh #{phan_anh.id} → {status_text}",
        noi_dung=f"Người xử lý: {nguoi_dung.ho_ten or nguoi_dung.ten_dang_nhap}. {cap_nhat.ket_qua_xu_ly or ''}".strip(),
        loai='PHAN_ANH',
        vai_tro_nhan='ROLE_ADMIN',
        lien_ket='/van-hanh?tab=phan_anh',
    )

    db.commit()
    return {"message": "Cap nhat thanh cong", "trang_thai": phan_anh.trang_thai}


# ============================================================================
# ENDPOINT: NDWI
# ============================================================================
@router.get("/ndwi", response_model=List[NDWITheoThangResponse])
async def lay_danh_sach_ndwi(
    diem_xa_id: Optional[int] = None,
    nam: Optional[int] = None,
    thang: Optional[int] = None,
    db: Session = Depends(get_db)
):
    """Lấy dữ liệu NDWI theo tháng/năm/điểm xả"""
    query = db.query(NDWITheoThang)

    if diem_xa_id:
        query = query.filter(NDWITheoThang.diem_xa_id == diem_xa_id)
    if nam:
        query = query.filter(NDWITheoThang.nam == nam)
    if thang:
        query = query.filter(NDWITheoThang.thang == thang)

    return query.order_by(NDWITheoThang.nam, NDWITheoThang.thang).all()


# ============================================================================
# ENDPOINT: NGUOI DUNG (admin only)
# ============================================================================
@router.get("/nguoi-dung", response_model=List[NguoiDungResponse])
async def lay_danh_sach_nguoi_dung(
    db: Session = Depends(get_db),
    _: NguoiDung = Depends(yeu_cau_vai_tro('ROLE_ADMIN'))
):
    """Lấy danh sách người dùng (chỉ ROLE_ADMIN)"""
    return db.query(NguoiDung).all()


@router.post("/nguoi-dung", response_model=NguoiDungResponse)
async def tao_nguoi_dung(
    nguoi_dung: NguoiDungCreate,
    db: Session = Depends(get_db),
    _: NguoiDung = Depends(yeu_cau_vai_tro('ROLE_ADMIN'))
):
    """Tạo người dùng mới (hash bcrypt, chỉ ROLE_ADMIN)"""
    mat_khau_hash = bcrypt.hashpw(
        nguoi_dung.mat_khau.encode('utf-8')[:72], bcrypt.gensalt()
    ).decode('utf-8')

    db_nguoi_dung = NguoiDung(
        **nguoi_dung.model_dump(exclude={'mat_khau'}),
        mat_khau_hash=mat_khau_hash
    )

    db.add(db_nguoi_dung)
    db.commit()
    db.refresh(db_nguoi_dung)
    return db_nguoi_dung


@router.put("/nguoi-dung/{user_id}", response_model=NguoiDungResponse)
async def cap_nhat_nguoi_dung(
    user_id: int,
    payload: NguoiDungUpdate,
    db: Session = Depends(get_db),
    hien_tai: NguoiDung = Depends(lay_nguoi_dung_hien_tai)
):
    """Admin sửa mọi tài khoản; người dùng chỉ sửa hồ sơ của chính mình."""
    if hien_tai.vai_tro != 'ROLE_ADMIN' and hien_tai.id != user_id:
        raise HTTPException(status_code=403, detail="Khong co quyen")
    nguoi = db.query(NguoiDung).filter(NguoiDung.id == user_id).first()
    if not nguoi:
        raise HTTPException(status_code=404, detail="Nguoi dung khong ton tai")
    data = payload.model_dump(exclude_unset=True, exclude={'mat_khau', 'vai_tro', 'trang_thai'})
    for k, v in data.items():
        setattr(nguoi, k, v)
    if hien_tai.vai_tro == 'ROLE_ADMIN':
        if payload.vai_tro is not None:
            if hien_tai.id == user_id and payload.vai_tro != 'ROLE_ADMIN':
                raise HTTPException(status_code=400, detail="Không thể tự hạ quyền quản trị của chính mình")
            nguoi.vai_tro = payload.vai_tro
        if payload.trang_thai is not None:
            if hien_tai.id == user_id and payload.trang_thai != 'hoat_dong':
                raise HTTPException(status_code=400, detail="Không thể tự khóa tài khoản đang đăng nhập")
            nguoi.trang_thai = payload.trang_thai
    if payload.mat_khau:
        nguoi.mat_khau_hash = bcrypt.hashpw(
            payload.mat_khau.encode('utf-8')[:72], bcrypt.gensalt()
        ).decode('utf-8')
    db.commit()
    db.refresh(nguoi)
    return nguoi


@router.get("/phan-anh/geojson")
async def lay_geojson_phan_anh(db: Session = Depends(get_db)):
    """GeoJSON phản ánh cộng đồng đã được kiểm duyệt để hiển thị trên bản đồ công khai."""
    features = []
    approved_states = ['tiep_nhan', 'phan_cong', 'xu_ly', 'dong']
    for pa in db.query(PhanAnhCongDong).filter(PhanAnhCongDong.trang_thai.in_(approved_states)).all():
        geom_str = db.execute(
            text("SELECT ST_AsGeoJSON(geom) FROM phan_anh_cong_dong WHERE id = :id"),
            {"id": pa.id}
        ).scalar()
        if not geom_str:
            continue
        features.append({
            "type": "Feature",
            "geometry": json.loads(geom_str),
            "properties": {
                "id": pa.id,
                "ten_nguoi_gui": pa.ten_nguoi_gui,
                "loai_phan_anh": pa.loai_phan_anh,
                "trang_thai": pa.trang_thai,
                "muc_do_uu_tien": pa.muc_do_uu_tien,
                "noi_dung": pa.noi_dung,
            }
        })
    return {"type": "FeatureCollection", "features": features}


@router.get("/canh-bao")
async def lay_canh_bao(
    limit: int = 20,
    db: Session = Depends(get_db)
):
    """Danh sách cảnh báo mới nhất (quan trắc vượt ngưỡng + phản ánh chưa đóng)."""
    qt = db.query(QuanTracMoiTruong).filter(
        QuanTracMoiTruong.trang_thai_qcvn.in_(['VI_PHAM', 'CANH_BAO'])
    ).order_by(QuanTracMoiTruong.thoi_gian_do.desc()).limit(limit).all()
    pa = db.query(PhanAnhCongDong).filter(
        ~PhanAnhCongDong.trang_thai.in_(['dong', 'tu_choi'])
    ).order_by(PhanAnhCongDong.thoi_gian.desc()).limit(limit).all()
    return {
        "quan_trac": [
            {
                "id": x.id,
                "diem_xa_id": x.diem_xa_id,
                "thoi_gian_do": x.thoi_gian_do,
                "trang_thai_qcvn": x.trang_thai_qcvn,
                "cod": x.cod,
                "bod5": x.bod5,
                "ph": x.ph,
            } for x in qt
        ],
        "phan_anh": [
            {
                "id": x.id,
                "ten_nguoi_gui": x.ten_nguoi_gui,
                "loai_phan_anh": x.loai_phan_anh,
                "trang_thai": x.trang_thai,
                "thoi_gian": x.thoi_gian,
                "muc_do_uu_tien": x.muc_do_uu_tien,
            } for x in pa
        ]
    }


@router.get("/truy-van/khong-gian")
async def truy_van_khong_gian(
    loai_hinh_sx: Optional[str] = None,
    luu_luong_min: Optional[float] = None,
    trang_thai_qcvn: Optional[str] = None,
    khoang_cach_song_m: Optional[float] = None,
    db: Session = Depends(get_db)
):
    """Truy vấn đa tiêu chí: loại hình, lưu lượng, trạng thái QCVN, gần sông."""
    sql = """
        WITH latest AS (
            SELECT DISTINCT ON (diem_xa_id) diem_xa_id, trang_thai_qcvn
            FROM quan_trac_moi_truong
            ORDER BY diem_xa_id, thoi_gian_do DESC
        )
        SELECT d.id, d.ten_diem_xa, c.ten_co_so, c.loai_hinh_sx,
               d.luu_luong_thiet_ke, d.qcvn_ap_dung,
               COALESCE(l.trang_thai_qcvn, 'DAT') AS trang_thai_qcvn,
               ST_AsGeoJSON(d.geom) AS geojson
        FROM diem_xa_thai d
        LEFT JOIN co_so_xa_thai c ON c.id = d.ma_co_so
        LEFT JOIN latest l ON l.diem_xa_id = d.id
        WHERE d.geom IS NOT NULL
    """
    params = {}
    if loai_hinh_sx:
        sql += " AND c.loai_hinh_sx ILIKE :loai"
        params['loai'] = f"%{loai_hinh_sx}%"
    if luu_luong_min is not None:
        sql += " AND d.luu_luong_thiet_ke >= :fmin"
        params['fmin'] = luu_luong_min
    if trang_thai_qcvn:
        sql += " AND COALESCE(l.trang_thai_qcvn, 'DAT') = :tt"
        params['tt'] = trang_thai_qcvn
    if khoang_cach_song_m:
        sql += """
            AND EXISTS (
                SELECT 1 FROM song_rach s
                WHERE s.geom IS NOT NULL
                  AND ST_DWithin(d.geom::geography, s.geom::geography, :kc)
            )
        """
        params['kc'] = khoang_cach_song_m

    rows = db.execute(text(sql), params).fetchall()
    features = []
    for r in rows:
        m = r._mapping
        features.append({
            "type": "Feature",
            "geometry": json.loads(m['geojson']) if m['geojson'] else None,
            "properties": {
                "id": m['id'],
                "ten": m['ten_diem_xa'],
                "co_so": m['ten_co_so'],
                "loai_hinh_sx": m['loai_hinh_sx'],
                "luu_luong_thiet_ke": m['luu_luong_thiet_ke'],
                "qcvn_ap_dung": m['qcvn_ap_dung'],
                "trang_thai_qcvn": m['trang_thai_qcvn'],
            }
        })
    return {"type": "FeatureCollection", "features": features, "so_luong": len(features)}


# ============================================================================
# ENDPOINT: THÔNG BÁO & LỊCH SỬ TIẾN ĐỘ THEO ROLE
# ============================================================================
@router.get("/thong-bao")
async def lay_thong_bao_cua_toi(
    limit: int = 50,
    db: Session = Depends(get_db),
    nguoi_dung: NguoiDung = Depends(lay_nguoi_dung_hien_tai)
):
    """Lấy danh sách & lịch sử thông báo của người dùng / vai trò hiện tại."""
    query = db.query(ThongBao).filter(
        (ThongBao.nguoi_nhan_id == nguoi_dung.id) |
        (ThongBao.vai_tro_nhan == nguoi_dung.vai_tro) |
        (ThongBao.vai_tro_nhan == 'ALL')
    )
    items = query.order_by(ThongBao.created_at.desc(), ThongBao.id.desc()).limit(limit).all()
    unread_count = query.filter(ThongBao.da_doc == False).count()
    return {
        "unread_count": unread_count,
        "vai_tro": nguoi_dung.vai_tro,
        "items": [
            {
                "id": tb.id,
                "tieu_de": tb.tieu_de,
                "noi_dung": tb.noi_dung,
                "loai": tb.loai,
                "lien_ket": tb.lien_ket,
                "da_doc": tb.da_doc,
                "vai_tro_nhan": tb.vai_tro_nhan,
                "created_at": tb.created_at.isoformat() if tb.created_at else None,
            }
            for tb in items
        ]
    }


@router.patch("/thong-bao/doc-tat-ca")
async def danh_dau_doc_tat_ca(
    db: Session = Depends(get_db),
    nguoi_dung: NguoiDung = Depends(lay_nguoi_dung_hien_tai)
):
    """Đánh dấu đã đọc toàn bộ thông báo của vai trò / người dùng hiện tại."""
    db.query(ThongBao).filter(
        (ThongBao.nguoi_nhan_id == nguoi_dung.id) |
        (ThongBao.vai_tro_nhan == nguoi_dung.vai_tro) |
        (ThongBao.vai_tro_nhan == 'ALL')
    ).filter(ThongBao.da_doc == False).update({"da_doc": True}, synchronize_session=False)
    db.commit()
    return {"message": "Đã đánh dấu đọc tất cả thông báo"}


@router.patch("/thong-bao/{tb_id}/doc")
async def danh_dau_da_doc(
    tb_id: int,
    db: Session = Depends(get_db),
    nguoi_dung: NguoiDung = Depends(lay_nguoi_dung_hien_tai)
):
    """Đánh dấu đã đọc một thông báo."""
    tb = db.query(ThongBao).filter(ThongBao.id == tb_id).first()
    if not tb:
        raise HTTPException(status_code=404, detail="Thong bao khong ton tai")
    tb.da_doc = True
    db.commit()
    return {"message": "Da doc", "id": tb_id}
