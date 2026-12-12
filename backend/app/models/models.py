from sqlalchemy import Column, Integer, String, Float, Date, Time, TIMESTAMP, Text, ARRAY, ForeignKey, JSON, Double, Boolean
from geoalchemy2 import Geometry
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base


class QuanHuyen(Base):
    """Ranh giới 22 quận/huyện/TP. Thủ Đức - MultiPolygon SRID 4326"""
    __tablename__ = "quan_huyen"

    id = Column(Integer, primary_key=True, index=True)
    ma_quan = Column(String(20), unique=True, nullable=False, index=True)
    ten_quan = Column(String(100), nullable=False)
    loai = Column(String(50))
    geom = Column(Geometry('MULTIPOLYGON', srid=4326))
    created_at = Column(TIMESTAMP, default=datetime.utcnow)

    co_so_xa_thai = relationship("CoSoXaThai", back_populates="quan_huyen")
    nguoi_dung = relationship("NguoiDung", back_populates="quan_huyen")


class PhuongXa(Base):
    """Phường/xã/thị trấn - ranh giới hành chính cấp xã (MultiPolygon 4326)"""
    __tablename__ = "phuong_xa"

    id = Column(Integer, primary_key=True, index=True)
    ma_xa = Column(String(20), unique=True, nullable=False, index=True)
    ten_xa = Column(String(150), nullable=False)
    loai = Column(String(20))            # 'phuong', 'xa', 'thi_tran'
    ma_huyen = Column(String(10))        # tham chiếu quan_huyen.ma_quan
    ten_huyen = Column(String(150))
    geom = Column(Geometry('MULTIPOLYGON', srid=4326))
    created_at = Column(TIMESTAMP, default=datetime.utcnow)


class SongRach(Base):
    """Mạng lưới sông rạch - MultiLineString SRID 4326"""
    __tablename__ = "song_rach"

    id = Column(Integer, primary_key=True, index=True)
    ten = Column(String(150), nullable=False)
    loai = Column(String(50))
    do_dai_km = Column(Float)
    geom = Column(Geometry('MULTILINESTRING', srid=4326))
    created_at = Column(TIMESTAMP, default=datetime.utcnow)


class CoSoXaThai(Base):
    """Doanh nghiệp, cơ sở sản xuất - quan_huyen 1-N co_so_xa_thai"""
    __tablename__ = "co_so_xa_thai"

    id = Column(Integer, primary_key=True, index=True)
    ten_co_so = Column(String(255), nullable=False)
    ma_so_thue = Column(String(20))
    loai_hinh_sx = Column(String(100))
    giay_phep = Column(String(100))
    cong_nghe_xu_ly = Column(String(255))
    dia_chi = Column(String(255))
    quan_huyen_id = Column(Integer, ForeignKey('quan_huyen.id'))
    geom = Column(Geometry('POINT', srid=4326))
    trang_thai = Column(String(20), default='hoat_dong')
    created_at = Column(TIMESTAMP, default=datetime.utcnow)
    updated_at = Column(TIMESTAMP, default=datetime.utcnow, onupdate=datetime.utcnow)

    quan_huyen = relationship("QuanHuyen", back_populates="co_so_xa_thai")
    diem_xa_thai = relationship("DiemXaThai", back_populates="co_so", cascade="all, delete-orphan")


class DiemXaThai(Base):
    """Điểm xả thải cụ thể - co_so_xa_thai 1-N diem_xa_thai"""
    __tablename__ = "diem_xa_thai"

    id = Column(Integer, primary_key=True, index=True)
    ma_co_so = Column(Integer, ForeignKey('co_so_xa_thai.id'))
    ten_diem_xa = Column(String(255))
    luu_luong_thiet_ke = Column(Double)   # F (m3/ngay)
    luu_luong_tiep_nhan = Column(Double)   # Q (m3/s)
    nguon_tiep_nhan = Column(String(255))
    qcvn_ap_dung = Column(String(20))      # 'QCVN_40:2011' | 'QCVN_14:2008'
    geom = Column(Geometry('POINT', srid=4326))
    trang_thai = Column(String(20), default='hoat_dong')
    created_at = Column(TIMESTAMP, default=datetime.utcnow)
    updated_at = Column(TIMESTAMP, default=datetime.utcnow, onupdate=datetime.utcnow)

    co_so = relationship("CoSoXaThai", back_populates="diem_xa_thai")
    quan_trac = relationship("QuanTracMoiTruong", back_populates="diem_xa_thai",
                             cascade="all, delete-orphan")
    ndwi = relationship("NDWITheoThang", back_populates="diem_xa_thai",
                        cascade="all, delete-orphan")


class QuanTracMoiTruong(Base):
    """Kết quả quan trắc - diem_xa_thai 1-N quan_trac_moi_truong"""
    __tablename__ = "quan_trac_moi_truong"

    id = Column(Integer, primary_key=True, index=True)
    diem_xa_id = Column(Integer, ForeignKey('diem_xa_thai.id', ondelete='CASCADE'))
    thoi_gian_do = Column(TIMESTAMP, nullable=False, index=True)

    # Các chỉ số quan trắc theo QCVN 40:2011 / QCVN 14:2008
    ph = Column(Float)
    bod5 = Column(Float)      # BOD5 (mg/L)
    cod = Column(Float)       # COD (mg/L)
    tss = Column(Float)       # Tổng chất rắn lơ lửng (mg/L)
    nh4_plus = Column(Float)  # Amoni tính theo N (mg/L)

    trang_thai_qcvn = Column(String(50))  # 'DAT' | 'CANH_BAO' | 'VI_PHAM'
    ghi_chu = Column(Text)
    created_at = Column(TIMESTAMP, default=datetime.utcnow)

    diem_xa_thai = relationship("DiemXaThai", back_populates="quan_trac")


class NguoiDung(Base):
    """Tài khoản phân quyền - vai_tro: ROLE_ADMIN | ROLE_INSPECTOR | ROLE_CITIZEN"""
    __tablename__ = "nguoi_dung"

    id = Column(Integer, primary_key=True, index=True)
    ten_dang_nhap = Column(String(50), unique=True, nullable=False, index=True)
    mat_khau_hash = Column(String(255), nullable=False)
    ho_ten = Column(String(100))
    email = Column(String(100), unique=True)
    so_dien_thoai = Column(String(20))
    quan_huyen_id = Column(Integer, ForeignKey('quan_huyen.id'))
    vai_tro = Column(String(30), nullable=False, default='ROLE_CITIZEN')
    trang_thai = Column(String(20), default='hoat_dong')
    lan_dang_nhap_cuoi = Column(TIMESTAMP)
    created_at = Column(TIMESTAMP, default=datetime.utcnow)
    updated_at = Column(TIMESTAMP, default=datetime.utcnow, onupdate=datetime.utcnow)

    quan_huyen = relationship("QuanHuyen", back_populates="nguoi_dung")
    phan_anh = relationship("PhanAnhCongDong", back_populates="nguoi_dung",
                            foreign_keys="PhanAnhCongDong.nguoi_dung_id")


class PhanAnhCongDong(Base):
    """Phản ánh từ người dân - nguoi_dung 1-N phan_anh_cong_dong"""
    __tablename__ = "phan_anh_cong_dong"

    id = Column(Integer, primary_key=True, index=True)
    nguoi_dung_id = Column(Integer, ForeignKey('nguoi_dung.id'))
    ten_nguoi_gui = Column(String(100))
    so_dien_thoai = Column(String(20))
    dia_chi = Column(Text)
    noi_dung = Column(Text, nullable=False)
    loai_phan_anh = Column(String(50))
    muc_do_uu_tien = Column(String(20), default='trung_binh')
    hinh_anh = Column(ARRAY(Text))
    trang_thai = Column(String(30), default='tiep_nhan')
    # 'tiep_nhan' | 'phan_cong' | 'xu_ly' | 'dong'
    thoi_gian = Column(TIMESTAMP, default=datetime.utcnow)
    nguoi_xu_ly = Column(Integer, ForeignKey('nguoi_dung.id'))
    ket_qua_xu_ly = Column(Text)
    thoi_gian_xu_ly = Column(TIMESTAMP)
    geom = Column(Geometry('POINT', srid=4326))
    created_at = Column(TIMESTAMP, default=datetime.utcnow)

    nguoi_dung = relationship("NguoiDung", back_populates="phan_anh",
                              foreign_keys=[nguoi_dung_id])


class NDWITheoThang(Base):
    """Chỉ số NDWI Sentinel-2 theo tháng theo điểm xả - PK (diem_xa_id, nam, thang)"""
    __tablename__ = "ndwi_theo_thang"

    diem_xa_id = Column(Integer, ForeignKey('diem_xa_thai.id', ondelete='CASCADE'),
                        primary_key=True)
    nam = Column(Integer, primary_key=True)
    thang = Column(Integer, primary_key=True)
    ndwi_mean = Column(Float)
    ndwi_median = Column(Float)
    cloud_cover = Column(Float)
    so_anh = Column(Integer)
    created_at = Column(TIMESTAMP, default=datetime.utcnow)

    diem_xa_thai = relationship("DiemXaThai", back_populates="ndwi")


class PhienBanQCVN(Base):
    """Cấu hình phiên bản quy chuẩn QCVN (cột A/B, hệ số Kq/Kf)"""
    __tablename__ = "phien_ban_qcvn"

    id = Column(Integer, primary_key=True, index=True)
    qcvn_code = Column(String(50), unique=True, nullable=False)
    ten_qcvn = Column(String(200), nullable=False)
    loai_nuoc_thai = Column(String(50))
    thong_tu_ban_hanh = Column(String(100))
    ngay_hieu_luc = Column(Date)
    cot_ap_dung = Column(String(10), default='B')  # 'A' | 'B'
    chi_so = Column(JSON)
    he_so_kq = Column(JSON)
    he_so_kf = Column(JSON)
    created_at = Column(TIMESTAMP, default=datetime.utcnow)


class ThongBao(Base):
    """Thông báo & nhật ký tiến độ theo từng vai trò / người dùng"""
    __tablename__ = "thong_bao"

    id = Column(Integer, primary_key=True, index=True)
    nguoi_nhan_id = Column(Integer, ForeignKey('nguoi_dung.id', ondelete='CASCADE'), nullable=True, index=True)
    vai_tro_nhan = Column(String(30), nullable=True, index=True)  # ROLE_ADMIN | ROLE_INSPECTOR | ROLE_CITIZEN | ALL
    tieu_de = Column(String(200), nullable=False)
    noi_dung = Column(Text, nullable=False)
    loai = Column(String(30), default='TIEN_DO')  # VI_PHAM | CANH_BAO | PHAN_ANH | TIEN_DO | HE_THONG
    lien_ket = Column(String(255), nullable=True)
    da_doc = Column(Boolean, default=False)
    created_at = Column(TIMESTAMP, default=datetime.utcnow, index=True)
