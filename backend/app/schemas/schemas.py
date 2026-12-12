from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime, date


# ============================================================================
# Schemas cho QuanHuyen
# ============================================================================
class QuanHuyenBase(BaseModel):
    ma_quan: str
    ten_quan: str
    loai: Optional[str] = None


class QuanHuyenCreate(QuanHuyenBase):
    pass


class QuanHuyenResponse(QuanHuyenBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


# ============================================================================
# Schemas cho PhuongXa
# ============================================================================
class PhuongXaResponse(BaseModel):
    id: int
    ma_xa: str
    ten_xa: str
    loai: Optional[str] = None
    ma_huyen: Optional[str] = None
    ten_huyen: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ============================================================================
# Schemas cho SongRach
# ============================================================================
class SongRachBase(BaseModel):
    ten: str
    loai: Optional[str] = None
    do_dai_km: Optional[float] = None


class SongRachCreate(SongRachBase):
    pass


class SongRachResponse(SongRachBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


# ============================================================================
# Schemas cho CoSoXaThai
# ============================================================================
class CoSoXaThaiBase(BaseModel):
    ten_co_so: str
    ma_so_thue: Optional[str] = None
    loai_hinh_sx: Optional[str] = None
    giay_phep: Optional[str] = None
    cong_nghe_xu_ly: Optional[str] = None
    dia_chi: Optional[str] = None
    quan_huyen_id: Optional[int] = None
    trang_thai: Optional[str] = 'hoat_dong'


class CoSoXaThaiCreate(CoSoXaThaiBase):
    ten_co_so: str = Field(..., min_length=1, description="Tên cơ sở bắt buộc")
    ma_so_thue: str = Field(..., min_length=1, description="Mã số thuế bắt buộc")
    loai_hinh_sx: str = Field(..., min_length=1, description="Loại hình sản xuất bắt buộc")
    giay_phep: str = Field(..., min_length=1, description="Số giấy phép bắt buộc")
    dia_chi: str = Field(..., min_length=1, description="Địa chỉ bắt buộc")
    quan_huyen_id: int = Field(..., gt=0, description="Quận/Huyện ID bắt buộc")
    lon: Optional[float] = Field(None, ge=106.2, le=107.2, description="Kinh độ cơ sở (EPSG:4326)")
    lat: Optional[float] = Field(None, ge=10.2, le=11.3, description="Vĩ độ cơ sở (EPSG:4326)")


class CoSoXaThaiResponse(CoSoXaThaiBase):
    id: int
    lon: Optional[float] = None
    lat: Optional[float] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ============================================================================
# Schemas cho DiemXaThai
# ============================================================================
class DiemXaThaiBase(BaseModel):
    ma_co_so: Optional[int] = None
    ten_diem_xa: Optional[str] = None
    luu_luong_thiet_ke: Optional[float] = None
    luu_luong_tiep_nhan: Optional[float] = None
    nguon_tiep_nhan: Optional[str] = None
    qcvn_ap_dung: Optional[str] = None
    trang_thai: Optional[str] = 'hoat_dong'


class DiemXaThaiCreate(DiemXaThaiBase):
    lon: float = Field(..., ge=106.2, le=107.2, description="Kinh độ TP.HCM (106.2 – 107.2, EPSG:4326)")
    lat: float = Field(..., ge=10.2, le=11.3, description="Vĩ độ TP.HCM (10.2 – 11.3, EPSG:4326)")


class DiemXaThaiResponse(DiemXaThaiBase):
    id: int
    lon: Optional[float] = None
    lat: Optional[float] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ============================================================================
# Schemas cho QuanTracMoiTruong
# ============================================================================
class QuanTracMoiTruongBase(BaseModel):
    diem_xa_id: int
    thoi_gian_do: datetime
    ph: Optional[float] = None
    bod5: Optional[float] = None
    cod: Optional[float] = None
    tss: Optional[float] = None
    nh4_plus: Optional[float] = None
    trang_thai_qcvn: Optional[str] = None
    ghi_chu: Optional[str] = None


class QuanTracMoiTruongCreate(QuanTracMoiTruongBase):
    ph: Optional[float] = Field(None, ge=0, le=14, description="pH hợp lệ từ 0 đến 14")
    bod5: Optional[float] = Field(None, ge=0, description="BOD5 >= 0 mg/L")
    cod: Optional[float] = Field(None, ge=0, description="COD >= 0 mg/L")
    tss: Optional[float] = Field(None, ge=0, description="TSS >= 0 mg/L")
    nh4_plus: Optional[float] = Field(None, ge=0, description="NH4+ >= 0 mg/L")


class QuanTracMoiTruongResponse(QuanTracMoiTruongBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


# ============================================================================
# Schemas cho NguoiDung
# ============================================================================
class NguoiDungBase(BaseModel):
    ten_dang_nhap: str
    ho_ten: Optional[str] = None
    email: Optional[str] = None
    so_dien_thoai: Optional[str] = None
    quan_huyen_id: Optional[int] = None
    vai_tro: str = 'ROLE_CITIZEN'


class NguoiDungCreate(NguoiDungBase):
    mat_khau: str


class NguoiDungResponse(NguoiDungBase):
    id: int
    trang_thai: str
    lan_dang_nhap_cuoi: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True


# Schemas cho đăng nhập / JWT
class LoginRequest(BaseModel):
    ten_dang_nhap: str
    mat_khau: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    vai_tro: str
    user_id: int
    ho_ten: Optional[str] = None


class NguoiDungUpdate(BaseModel):
    ho_ten: Optional[str] = None
    email: Optional[str] = None
    so_dien_thoai: Optional[str] = None
    quan_huyen_id: Optional[int] = None
    vai_tro: Optional[str] = None
    trang_thai: Optional[str] = None
    mat_khau: Optional[str] = None


class CoSoXaThaiUpdate(CoSoXaThaiBase):
    ten_co_so: Optional[str] = None
    lon: Optional[float] = Field(None, ge=106.2, le=107.2, description="Kinh độ TP.HCM (106.2 – 107.2)")
    lat: Optional[float] = Field(None, ge=10.2, le=11.3, description="Vĩ độ TP.HCM (10.2 – 11.3)")


class DiemXaThaiUpdate(DiemXaThaiBase):
    lon: Optional[float] = Field(None, ge=106.2, le=107.2, description="Kinh độ TP.HCM (106.2 – 107.2)")
    lat: Optional[float] = Field(None, ge=10.2, le=11.3, description="Vĩ độ TP.HCM (10.2 – 11.3)")


# ============================================================================
# Schemas cho PhanAnhCongDong
# ============================================================================
class PhanAnhCongDongBase(BaseModel):
    ten_nguoi_gui: Optional[str] = None
    so_dien_thoai: Optional[str] = None
    dia_chi: Optional[str] = None
    noi_dung: str
    loai_phan_anh: Optional[str] = None
    muc_do_uu_tien: Optional[str] = 'trung_binh'
    hinh_anh: Optional[List[str]] = None


class PhanAnhCongDongCreate(PhanAnhCongDongBase):
    lon: float = Field(..., description="Kinh độ")
    lat: float = Field(..., description="Vĩ độ")


class PhanAnhCongDongResponse(PhanAnhCongDongBase):
    id: int
    nguoi_dung_id: Optional[int] = None
    trang_thai: str
    thoi_gian: datetime
    nguoi_xu_ly: Optional[int] = None
    ket_qua_xu_ly: Optional[str] = None
    thoi_gian_xu_ly: Optional[datetime] = None
    lon: Optional[float] = None
    lat: Optional[float] = None
    created_at: datetime

    class Config:
        from_attributes = True


class PhanAnhCapNhatTrangThai(BaseModel):
    trang_thai: str = Field(..., description="cho_duyet | tiep_nhan | phan_cong | xu_ly | dong | tu_choi")
    nguoi_xu_ly_id: int
    ket_qua_xu_ly: Optional[str] = None


# ============================================================================
# Schemas cho NDWITheoThang
# ============================================================================
class NDWITheoThangBase(BaseModel):
    diem_xa_id: int
    nam: int
    thang: int = Field(..., ge=1, le=12)
    ndwi_mean: Optional[float] = None
    ndwi_median: Optional[float] = None
    cloud_cover: Optional[float] = None
    so_anh: Optional[int] = None


class NDWITheoThangCreate(NDWITheoThangBase):
    pass


class NDWITheoThangResponse(NDWITheoThangBase):
    created_at: datetime

    class Config:
        from_attributes = True


# ============================================================================
# Schemas cho QCVN (đối chiếu)
# ============================================================================
class QCVNRequest(BaseModel):
    diem_xa_thai_id: int
    chi_so: str  # 'ph', 'bod5', 'cod', 'tss', 'nh4_plus'
    gia_tri_do: float
    luong_nguon_tiep_nhan: Optional[float] = None  # Q (m3/s) - lay tu diem_xa_thai neu None
    luong_nguon_thai: Optional[float] = None       # F (m3/ngay) - lay tu diem_xa_thai neu None
    cot_qcvn: Optional[str] = 'B'                  # Cot A / Cot B


class QCVNResponse(BaseModel):
    chi_so: str
    gia_tri_do: float
    c_max: Optional[float] = None
    c_max_min: Optional[float] = None   # pH: khoang min
    c_max_max: Optional[float] = None   # pH: khoang max
    kq: Optional[float] = None
    kf: Optional[float] = None
    trang_thai: str
    don_vi: str = ''
    ghi_chu: str = ''


# ============================================================================
# Schemas cho Phân tích vùng đệm
# ============================================================================
class VungDemRequest(BaseModel):
    diem_xa_thai_id: int
    ban_kinh_m: float = Field(..., gt=0, description="Bán kính vùng đệm (mét)")


class DoiTuongNhayCamResponse(BaseModel):
    loai_doi_tuong: str
    ten_doi_tuong: str
    khoang_cach_m: float


class VungDemResponse(BaseModel):
    vung_dem_geojson: dict
    danh_sach_nhay_cam: List[DoiTuongNhayCamResponse]
    ban_kinh_m: float


# ============================================================================
# Schemas cho Báo cáo
# ============================================================================
class BaoCaoRequest(BaseModel):
    diem_xa_thai_id: Optional[int] = None
    tu_ngay: date
    den_ngay: date
    loai_bao_cao: str = 'excel'  # 'excel', 'pdf'
