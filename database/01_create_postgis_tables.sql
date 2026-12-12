-- ============================================================================
-- SCRIPT KHỞI TẠO CƠ SỞ DỮ LIỆU POSTGIS
-- Hệ thống Web GIS Quản lý và Giám sát các Điểm Xả Thải Môi trường
-- TP. Hồ Chí Minh giai đoạn 2020-2026
-- Schema theo ERD đề cương đồ án (Phụ lục C, F)
-- ============================================================================

-- Bật extension PostGIS
CREATE EXTENSION IF NOT EXISTS postgis;

-- ============================================================================
-- BẢNG: QUAN_HUYEN (Ranh giới 22 quận/huyện/TP. Thủ Đức)
-- ============================================================================
CREATE TABLE IF NOT EXISTS quan_huyen (
    id SERIAL PRIMARY KEY,
    ma_quan VARCHAR(20) UNIQUE NOT NULL,
    ten_quan VARCHAR(100) NOT NULL,
    loai VARCHAR(50), -- 'quan', 'huyen', 'tp_thu_duc'
    geom GEOMETRY(MultiPolygon, 4326),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_quan_huyen_geom ON quan_huyen USING GIST(geom);

-- ============================================================================
-- BẢNG: PHUONG_XA (Phường/xã/thị trấn thuộc quận huyện - dữ liệu ranh giới thật)
-- ============================================================================
CREATE TABLE IF NOT EXISTS phuong_xa (
    id SERIAL PRIMARY KEY,
    ma_xa VARCHAR(20) UNIQUE NOT NULL,
    ten_xa VARCHAR(150) NOT NULL,
    loai VARCHAR(20), -- 'phuong', 'xa', 'thi_tran'
    ma_huyen VARCHAR(10), -- mã huyện thuộc về (tham chiếu quan_huyen.ma_quan)
    ten_huyen VARCHAR(150),
    geom GEOMETRY(MultiPolygon, 4326),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_phuong_xa_geom ON phuong_xa USING GIST(geom);
CREATE INDEX IF NOT EXISTS idx_phuong_xa_huyen ON phuong_xa(ma_huyen);

-- ============================================================================
-- BẢNG: SONG_RACH (Mạng lưới sông rạch nội thành & sông Sài Gòn - Đồng Nai)
-- ============================================================================
CREATE TABLE IF NOT EXISTS song_rach (
    id SERIAL PRIMARY KEY,
    ten VARCHAR(150) NOT NULL,
    loai VARCHAR(50), -- 'song_nuoc_ngot', 'kenh_rach', 'song_thuy_lieu'
    do_dai_km FLOAT,
    geom GEOMETRY(MultiLineString, 4326),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_song_rach_geom ON song_rach USING GIST(geom);

-- ============================================================================
-- BẢNG: CO_SO_XA_THAI (Doanh nghiệp, cơ sở sản xuất)
-- quan_huyen 1 - N co_so_xa_thai
-- ============================================================================
CREATE TABLE IF NOT EXISTS co_so_xa_thai (
    id SERIAL PRIMARY KEY,
    ten_co_so VARCHAR(255) NOT NULL,
    ma_so_thue VARCHAR(20),
    loai_hinh_sx VARCHAR(100), -- 'kcn', 'det_nhuom', 'thuc_pham', 'benh_vien'...
    giay_phep VARCHAR(100), -- Số giấy phép môi trường
    cong_nghe_xu_ly VARCHAR(255),
    dia_chi VARCHAR(255),
    quan_huyen_id INTEGER REFERENCES quan_huyen(id),
    geom GEOMETRY(Point, 4326), -- Vị trí cơ sở (phục vụ bản đồ, phân tích khoảng cách)
    trang_thai VARCHAR(20) DEFAULT 'hoat_dong', -- 'hoat_dong', 'tam_dung', 'ngung'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_co_so_xa_thai_geom ON co_so_xa_thai USING GIST(geom);
CREATE INDEX IF NOT EXISTS idx_co_so_xa_thai_quan ON co_so_xa_thai(quan_huyen_id);

-- ============================================================================
-- BẢNG: DIEM_XA_THAI (Điểm xả thải cụ thể)
-- co_so_xa_thai 1 - N diem_xa_thai
-- ============================================================================
CREATE TABLE IF NOT EXISTS diem_xa_thai (
    id SERIAL PRIMARY KEY,
    ma_co_so INTEGER REFERENCES co_so_xa_thai(id),
    ten_diem_xa VARCHAR(255),
    luu_luong_thiet_ke DOUBLE PRECISION, -- Lưu lượng xả thiết kế (m3/ngày) = F
    luu_luong_tiep_nhan DOUBLE PRECISION, -- Lưu lượng nguồn tiếp nhận Q (m3/s)
    nguon_tiep_nhan VARCHAR(255), -- Tên sông, rạch tiếp nhận
    qcvn_ap_dung VARCHAR(20), -- 'QCVN_40:2011' (công nghiệp), 'QCVN_14:2008' (sinh hoạt)
    geom GEOMETRY(Point, 4326),
    trang_thai VARCHAR(20) DEFAULT 'hoat_dong',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_diem_xa_thai_geom ON diem_xa_thai USING GIST(geom);
CREATE INDEX IF NOT EXISTS idx_diem_xa_thai_co_so ON diem_xa_thai(ma_co_so);

-- ============================================================================
-- BẢNG: QUAN_TRAC_MOI_TRUONG (Kết quả quan trắc theo thời gian)
-- diem_xa_thai 1 - N quan_trac_moi_truong
-- ============================================================================
CREATE TABLE IF NOT EXISTS quan_trac_moi_truong (
    id SERIAL PRIMARY KEY,
    diem_xa_id INTEGER REFERENCES diem_xa_thai(id) ON DELETE CASCADE,
    thoi_gian_do TIMESTAMP NOT NULL,
    -- Các chỉ số quan trắc theo QCVN 40:2011 / QCVN 14:2008
    ph FLOAT,
    bod5 FLOAT,   -- BOD5 (mg/L)
    cod FLOAT,    -- COD (mg/L)
    tss FLOAT,    -- Tổng chất rắn lơ lửng TSS (mg/L)
    nh4_plus FLOAT, -- Amoni tính theo N (mg/L)
    trang_thai_qcvn VARCHAR(50), -- 'DAT' | 'CANH_BAO' | 'VI_PHAM'
    ghi_chu TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_quan_trac_thoi_gian ON quan_trac_moi_truong(thoi_gian_do);
CREATE INDEX IF NOT EXISTS idx_quan_trac_diem ON quan_trac_moi_truong(diem_xa_id);
CREATE INDEX IF NOT EXISTS idx_quan_trac_diem_thoi_gian ON quan_trac_moi_truong(diem_xa_id, thoi_gian_do);

-- ============================================================================
-- BẢNG: NGUOI_DUNG (Phân quyền RBAC)
-- vai_tro: ROLE_ADMIN | ROLE_INSPECTOR | ROLE_CITIZEN
-- ============================================================================
CREATE TABLE IF NOT EXISTS nguoi_dung (
    id SERIAL PRIMARY KEY,
    ten_dang_nhap VARCHAR(50) UNIQUE NOT NULL,
    mat_khau_hash VARCHAR(255) NOT NULL, -- Bcrypt
    ho_ten VARCHAR(100),
    email VARCHAR(100) UNIQUE,
    so_dien_thoai VARCHAR(20),
    quan_huyen_id INTEGER REFERENCES quan_huyen(id), -- Khu vực phụ trách (inspector)
    vai_tro VARCHAR(30) NOT NULL DEFAULT 'ROLE_CITIZEN'
        CHECK (vai_tro IN ('ROLE_ADMIN', 'ROLE_INSPECTOR', 'ROLE_CITIZEN')),
    trang_thai VARCHAR(20) DEFAULT 'hoat_dong', -- 'hoat_dong', 'khoa', 'tam_dung'
    lan_dang_nhap_cuoi TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_nguoi_dung_ten_dang_nhap ON nguoi_dung(ten_dang_nhap);
CREATE INDEX IF NOT EXISTS idx_nguoi_dung_vai_tro ON nguoi_dung(vai_tro);

-- ============================================================================
-- BẢNG: PHAN_ANH_CONG_DONG (Phản ánh từ người dân)
-- nguoi_dung 1 - N phan_anh_cong_dong
-- Trạng thái: 'tiep_nhan' | 'phan_cong' | 'xu_ly' | 'dong'
-- ============================================================================
CREATE TABLE IF NOT EXISTS phan_anh_cong_dong (
    id SERIAL PRIMARY KEY,
    nguoi_dung_id INTEGER REFERENCES nguoi_dung(id),
    ten_nguoi_gui VARCHAR(100),
    so_dien_thoai VARCHAR(20),
    dia_chi TEXT,
    noi_dung TEXT NOT NULL,
    loai_phan_anh VARCHAR(50), -- 'nuoc_o_nhiem', 'mui_hoi', 'chat_thai', 'mau_nuoc', 'khac'
    muc_do_uu_tien VARCHAR(20) DEFAULT 'trung_binh', -- 'thap', 'trung_binh', 'cao', 'khan_cap'
    hinh_anh TEXT[], -- Mảng đường dẫn ảnh hiện trường
    trang_thai VARCHAR(30) DEFAULT 'tiep_nhan', -- 'tiep_nhan', 'phan_cong', 'xu_ly', 'dong'
    thoi_gian TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    nguoi_xu_ly INTEGER REFERENCES nguoi_dung(id),
    ket_qua_xu_ly TEXT,
    thoi_gian_xu_ly TIMESTAMP,
    geom GEOMETRY(Point, 4326),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_phan_anh_geom ON phan_anh_cong_dong USING GIST(geom);
CREATE INDEX IF NOT EXISTS idx_phan_anh_thoi_gian ON phan_anh_cong_dong(thoi_gian);
CREATE INDEX IF NOT EXISTS idx_phan_anh_trang_thai ON phan_anh_cong_dong(trang_thai);
CREATE INDEX IF NOT EXISTS idx_phan_anh_nguoi_dung ON phan_anh_cong_dong(nguoi_dung_id);

-- ============================================================================
-- BẢNG: NDWI_THEO_THANG (Chỉ số NDWI Sentinel-2 theo tháng theo điểm xả)
-- PK composite: (diem_xa_id, nam, thang)
-- ============================================================================
CREATE TABLE IF NOT EXISTS ndwi_theo_thang (
    diem_xa_id INTEGER REFERENCES diem_xa_thai(id) ON DELETE CASCADE,
    nam INTEGER NOT NULL,
    thang INTEGER NOT NULL CHECK (thang >= 1 AND thang <= 12),
    ndwi_mean FLOAT, -- NDWI trung bình trong vùng đệm 500m
    ndwi_median FLOAT,
    cloud_cover FLOAT,
    so_anh INTEGER, -- Số ảnh Sentinel-2 dùng tính trung vị
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (diem_xa_id, nam, thang)
);

CREATE INDEX IF NOT EXISTS idx_ndwi_thoi_gian ON ndwi_theo_thang(nam, thang);

-- ============================================================================
-- BẢNG: PHIEN_BAN_QCVN (Cấu hình linh hoạt bảng quy chuẩn theo ngành nghề)
-- ============================================================================
CREATE TABLE IF NOT EXISTS phien_ban_qcvn (
    id SERIAL PRIMARY KEY,
    qcvn_code VARCHAR(50) UNIQUE NOT NULL, -- 'QCVN_40:2011', 'QCVN_14:2008'
    ten_qcvn VARCHAR(200) NOT NULL,
    loai_nuoc_thai VARCHAR(50), -- 'cong_nghiep', 'sinh_hoat'
    thong_tu_ban_hanh VARCHAR(100),
    ngay_hieu_luc DATE,
    cot_ap_dung VARCHAR(10) DEFAULT 'B', -- Cột A (cấp nước sinh hoạt) / Cột B
    chi_so JSONB, -- Ngưỡng C theo từng chỉ số
    he_so_kq JSONB, -- Bảng hệ số Kq
    he_so_kf JSONB, -- Bảng hệ số Kf
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- HÀM: TÍNH HỆ SỐ Kq (theo lưu lượng nguồn tiếp nhận Q, m3/s)
-- Theo QCVN 40:2011/BTNMT - Phụ lục G đề cương
--   Q <= 50      -> 0.9
--   50 < Q <= 200 -> 1.0
--   200 < Q <= 500 -> 1.1
--   Q > 500      -> 1.2
-- ============================================================================
CREATE OR REPLACE FUNCTION tinh_kq(p_q DOUBLE PRECISION)
RETURNS DOUBLE PRECISION AS $$
BEGIN
    IF p_q <= 50 THEN RETURN 0.9;
    ELSIF p_q <= 200 THEN RETURN 1.0;
    ELSIF p_q <= 500 THEN RETURN 1.1;
    ELSE RETURN 1.2;
    END IF;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- ============================================================================
-- HÀM: TÍNH HỆ SỐ Kf (theo lưu lượng nguồn thải F, m3/ngày)
--   F <= 50       -> 1.2
--   50 < F <= 500 -> 1.1
--   500 < F <= 5000 -> 1.0
--   F > 5000      -> 0.9
-- ============================================================================
CREATE OR REPLACE FUNCTION tinh_kf(p_f DOUBLE PRECISION)
RETURNS DOUBLE PRECISION AS $$
BEGIN
    IF p_f <= 50 THEN RETURN 1.2;
    ELSIF p_f <= 500 THEN RETURN 1.1;
    ELSIF p_f <= 5000 THEN RETURN 1.0;
    ELSE RETURN 0.9;
    END IF;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- ============================================================================
-- HÀM: TÍNH Cmax = C x Kq x Kf (QCVN 40:2011)
-- QCVN 14:2008 không dùng hệ số K -> gọi với kq=kf=1
-- ============================================================================
CREATE OR REPLACE FUNCTION tinh_cmax(
    p_chi_so_goc DOUBLE PRECISION,
    p_luong_tiep_nhan DOUBLE PRECISION, -- Q (m3/s)
    p_luong_thai DOUBLE PRECISION       -- F (m3/ngày)
) RETURNS DOUBLE PRECISION AS $$
BEGIN
    RETURN p_chi_so_goc * tinh_kq(p_luong_tiep_nhan) * tinh_kf(p_luong_thai);
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- HÀM: PHÂN TÍCH VÙNG ĐỆM (ST_Buffer) - EPSG 4326 -> 5899 -> buffer -> 4326
-- ============================================================================
CREATE OR REPLACE FUNCTION phan_tich_vung_dem(
    p_diem_xa_thai_id INTEGER,
    p_ban_kinh_m DOUBLE PRECISION
) RETURNS GEOMETRY AS $$
DECLARE
    v_geom_4326 GEOMETRY;
    v_geom_5899 GEOMETRY;
    v_buffer_5899 GEOMETRY;
    v_buffer_4326 GEOMETRY;
BEGIN
    SELECT geom INTO v_geom_4326
    FROM diem_xa_thai
    WHERE id = p_diem_xa_thai_id;

    IF v_geom_4326 IS NULL THEN
        RAISE EXCEPTION 'Diem xa thai khong ton tai';
    END IF;

    -- Chuyển sang VN-2000 (EPSG 5899) để tính buffer theo mét chính xác
    v_geom_5899 := ST_Transform(v_geom_4326, 5899);
    v_buffer_5899 := ST_Buffer(v_geom_5899, p_ban_kinh_m);
    v_buffer_4326 := ST_Transform(v_buffer_5899, 4326);

    RETURN v_buffer_4326;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- HÀM: TÌM ĐỐI TƯỢNG NHẠY CẢM TRONG VÙNG ĐỆM
-- ============================================================================
CREATE OR REPLACE FUNCTION tim_doi_tuong_nhay_cam(
    p_vung_dem GEOMETRY
) RETURNS TABLE(
    loai_doi_tuong VARCHAR(50),
    ten_doi_tuong VARCHAR(200),
    khoang_cach_m DOUBLE PRECISION
) AS $$
BEGIN
    -- Quận/huyện bị vùng đệm cắt qua
    RETURN QUERY
    SELECT
        'quan_huyen'::VARCHAR(50),
        qh.ten_quan,
        ST_Distance(p_vung_dem::geography, qh.geom::geography)
    FROM quan_huyen qh
    WHERE ST_Intersects(p_vung_dem, qh.geom);

    -- Sông rạch bị ảnh hưởng
    RETURN QUERY
    SELECT
        'song_rach'::VARCHAR(50),
        sr.ten,
        ST_Distance(p_vung_dem::geography, sr.geom::geography)
    FROM song_rach sr
    WHERE ST_Intersects(p_vung_dem, sr.geom);

    -- Cơ sở y tế / trường học trong vùng đệm
    RETURN QUERY
    SELECT
        'co_so_dac_biet'::VARCHAR(50),
        cs.ten_co_so,
        ST_Distance(p_vung_dem::geography, cs.geom::geography)
    FROM co_so_xa_thai cs
    WHERE cs.loai_hinh_sx IN ('benh_vien', 'truong_hoc', 'khu_dan_cu')
      AND ST_Intersects(p_vung_dem, cs.geom);
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- HÀM: PHÂN LOẠI TRẠNG THÁI QCVN
-- DAT: dưới 80% Cmax | CANH_BAO: 80% - 100% Cmax | VI_PHAM: > Cmax
-- ============================================================================
CREATE OR REPLACE FUNCTION tinh_trang_thai_qcvn(
    p_chi_so_do DOUBLE PRECISION,
    p_cmax DOUBLE PRECISION,
    p_nguong_canh_bao DOUBLE PRECISION DEFAULT 0.8
) RETURNS VARCHAR(20) AS $$
BEGIN
    IF p_chi_so_do <= p_cmax * p_nguong_canh_bao THEN
        RETURN 'DAT';
    ELSIF p_chi_so_do <= p_cmax THEN
        RETURN 'CANH_BAO';
    ELSE
        RETURN 'VI_PHAM';
    END IF;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- ============================================================================
-- COMMENT GIẢI THÍCH
-- ============================================================================
COMMENT ON TABLE quan_huyen IS 'Ranh gioi 22 quan/huyen/TP. Thu Duc';
COMMENT ON TABLE song_rach IS 'Mang luoi song rach noi thanh & song Sai Gon - Dong Nai';
COMMENT ON TABLE co_so_xa_thai IS 'Danh muc doanh nghiep, co so san xuat';
COMMENT ON TABLE diem_xa_thai IS 'Cac diem xa thai cu the (Point, 4326)';
COMMENT ON TABLE quan_trac_moi_truong IS 'Ket qua quan trac moi truong theo thoi gian';
COMMENT ON TABLE nguoi_dung IS 'Tai khoan phan quyen ROLE_ADMIN/ROLE_INSPECTOR/ROLE_CITIZEN';
COMMENT ON TABLE phan_anh_cong_dong IS 'Phan anh tu nguoi dan kem GPS va hinh anh';
COMMENT ON TABLE ndwi_theo_thang IS 'Chi so NDWI Sentinel-2 theo thang theo diem xa';
COMMENT ON TABLE phien_ban_qcvn IS 'Cau hinh phien ban quy chuan QCVN';
