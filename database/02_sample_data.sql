-- ============================================================================
-- SCRIPT CHÈN DỮ LIỆU MẪU - Schema theo đề cương đồ án
-- ============================================================================

-- ============================================================================
-- QUAN_HUYEN: 22 quận/huyện/TP. Thủ Đức (đa giác đơn giản hóa bao vùng TP.HCM)
-- ============================================================================
INSERT INTO quan_huyen (ma_quan, ten_quan, loai, geom) VALUES
('Q1',  'Quận 1',        'quan',        ST_GeomFromText('POLYGON((106.695 10.770,106.710 10.770,106.710 10.790,106.695 10.790,106.695 10.770))', 4326)),
('Q2',  'Quận 2 (cũ)',   'quan',        ST_GeomFromText('POLYGON((106.730 10.770,106.790 10.770,106.790 10.830,106.730 10.830,106.730 10.770))', 4326)),
('Q3',  'Quận 3',        'quan',        ST_GeomFromText('POLYGON((106.680 10.770,106.695 10.770,106.695 10.790,106.680 10.790,106.680 10.770))', 4326)),
('Q4',  'Quận 4',        'quan',        ST_GeomFromText('POLYGON((106.680 10.750,106.695 10.750,106.695 10.770,106.680 10.770,106.680 10.750))', 4326)),
('Q5',  'Quận 5',        'quan',        ST_GeomFromText('POLYGON((106.665 10.745,106.680 10.745,106.680 10.760,106.665 10.760,106.665 10.745))', 4326)),
('Q6',  'Quận 6',        'quan',        ST_GeomFromText('POLYGON((106.650 10.740,106.665 10.740,106.665 10.755,106.650 10.755,106.650 10.740))', 4326)),
('Q7',  'Quận 7',        'quan',        ST_GeomFromText('POLYGON((106.690 10.710,106.740 10.710,106.740 10.760,106.690 10.760,106.690 10.710))', 4326)),
('Q8',  'Quận 8',        'quan',        ST_GeomFromText('POLYGON((106.630 10.725,106.650 10.725,106.650 10.745,106.630 10.745,106.630 10.725))', 4326)),
('Q10', 'Quận 10',       'quan',        ST_GeomFromText('POLYGON((106.655 10.765,106.670 10.765,106.670 10.780,106.655 10.780,106.655 10.765))', 4326)),
('Q11', 'Quận 11',       'quan',        ST_GeomFromText('POLYGON((106.640 10.750,106.655 10.750,106.655 10.765,106.640 10.765,106.640 10.750))', 4326)),
('Q12', 'Quận 12',       'quan',        ST_GeomFromText('POLYGON((106.620 10.715,106.640 10.715,106.640 10.740,106.620 10.740,106.620 10.715))', 4326)),
('BTH', 'Bình Thạnh',    'quan',        ST_GeomFromText('POLYGON((106.655 10.790,106.675 10.790,106.675 10.815,106.655 10.815,106.655 10.790))', 4326)),
('GOV', 'Gò Vấp',        'quan',        ST_GeomFromText('POLYGON((106.625 10.825,106.660 10.825,106.660 10.850,106.625 10.850,106.625 10.825))', 4326)),
('PHU', 'Phú Nhuận',     'quan',        ST_GeomFromText('POLYGON((106.675 10.790,106.690 10.790,106.690 10.805,106.675 10.805,106.675 10.790))', 4326)),
('TD',  'TP. Thủ Đức',   'tp_thu_duc',  ST_GeomFromText('POLYGON((106.730 10.790,106.850 10.790,106.850 10.900,106.730 10.900,106.730 10.790))', 4326)),
('BN',  'Bình Chánh',    'huyen',       ST_GeomFromText('POLYGON((106.520 10.650,106.620 10.650,106.620 10.720,106.520 10.720,106.520 10.650))', 4326)),
('BT',  'Bình Tân',      'huyen',       ST_GeomFromText('POLYGON((106.560 10.680,106.630 10.680,106.630 10.745,106.560 10.745,106.560 10.680))', 4326)),
('CCH', 'Củ Chi',        'huyen',       ST_GeomFromText('POLYGON((106.400 10.850,106.550 10.850,106.550 11.050,106.400 11.050,106.400 10.850))', 4326)),
('HCM', 'Hóc Môn',       'huyen',       ST_GeomFromText('POLYGON((106.600 10.850,106.700 10.850,106.700 10.950,106.600 10.950,106.600 10.850))', 4326)),
('NT',  'Nhà Bè',        'huyen',       ST_GeomFromText('POLYGON((106.700 10.650,106.820 10.650,106.820 10.760,106.700 10.760,106.700 10.650))', 4326)),
('TC',  'Tân Bình',      'huyen',       ST_GeomFromText('POLYGON((106.635 10.790,106.685 10.790,106.685 10.830,106.635 10.830,106.635 10.790))', 4326)),
('TCN', 'Tân Phú',       'quan',        ST_GeomFromText('POLYGON((106.590 10.760,106.635 10.760,106.635 10.800,106.590 10.800,106.590 10.760))', 4326));

-- ============================================================================
-- SONG_RACH: mạng lưới sông rạch & sông Sài Gòn - Đồng Nai
-- ============================================================================
INSERT INTO song_rach (ten, loai, do_dai_km, geom) VALUES
('Sông Sài Gòn',        'song_nuoc_ngot', 50.0, ST_GeomFromText('LINESTRING(106.700 10.770,106.720 10.800,106.750 10.830,106.780 10.860)', 4326)),
('Sông Đồng Nai',       'song_nuoc_ngot', 60.0, ST_GeomFromText('LINESTRING(106.820 10.780,106.850 10.820,106.870 10.860)', 4326)),
('Sông Nhiêu Lộc',      'song_nuoc_ngot', 15.0, ST_GeomFromText('LINESTRING(106.680 10.780,106.690 10.810,106.700 10.840)', 4326)),
('Sông Thị Vải',        'song_nuoc_ngot', 25.0, ST_GeomFromText('LINESTRING(106.790 10.740,106.810 10.770,106.830 10.800)', 4326)),
('Kênh Tàu Hủ',         'kenh_rach',       8.0,  ST_GeomFromText('LINESTRING(106.660 10.750,106.670 10.770,106.680 10.790)', 4326)),
('Kênh Bến Nghé',       'kenh_rach',      12.0, ST_GeomFromText('LINESTRING(106.700 10.770,106.710 10.780,106.720 10.790)', 4326)),
('Kênh Lò Gốm',         'kenh_rach',       6.0,  ST_GeomFromText('LINESTRING(106.630 10.730,106.640 10.750,106.650 10.770)', 4326)),
('Kênh Thị Nghè',       'kenh_rach',      10.0, ST_GeomFromText('LINESTRING(106.710 10.800,106.720 10.820,106.730 10.840)', 4326));

-- ============================================================================
-- CO_SO_XA_THAI: doanh nghiệp, cơ sở sản xuất
-- ============================================================================
INSERT INTO co_so_xa_thai (ten_co_so, ma_so_thue, loai_hinh_sx, giay_phep, cong_nghe_xu_ly, dia_chi, quan_huyen_id, geom) VALUES
('KCN Tân Bình',            '0312345678', 'kcn',               'GP-2020-001', 'XLNT sinh học + hóa lý', 'KCN Tân Bình, TP.HCM',           (SELECT id FROM quan_huyen WHERE ma_quan='TC'),  ST_GeomFromText('POINT(106.660 10.810)', 4326)),
('KCN Tân Tạo',             '0312345679', 'kcn',               'GP-2020-002', 'XLNT cơ học + sinh học', 'KCN Tân Tạo, Bình Tân',          (SELECT id FROM quan_huyen WHERE ma_quan='BT'),  ST_GeomFromText('POINT(106.590 10.710)', 4326)),
('KCN Linh Trung',          '0312345680', 'kcn',               'GP-2021-003', 'XLNT sinh học hiếu khí', 'KCN Linh Trung, TP. Thủ Đức',    (SELECT id FROM quan_huyen WHERE ma_quan='TD'),  ST_GeomFromText('POINT(106.760 10.860)', 4326)),
('KCN Hiệp Phước',          '0312345681', 'kcn',               'GP-2021-004', 'XLNT kết hợp',            'KCN Hiệp Phước, Nhà Bè',         (SELECT id FROM quan_huyen WHERE ma_quan='NT'),  ST_GeomFromText('POINT(106.790 10.720)', 4326)),
('Cơ sở chế biến thực phẩm ABC', '0312345682', 'thuc_pham',   'GP-2019-005', 'XLNT sinh học',           'Quận 12, TP.HCM',                (SELECT id FROM quan_huyen WHERE ma_quan='Q12'), ST_GeomFromText('POINT(106.630 10.725)', 4326)),
('Nhà máy dệt XYZ',         '0312345683', 'det_nhuom',        'GP-2020-006', 'XLNT hóa lý + sinh học',  'Tân Phú, TP.HCM',                (SELECT id FROM quan_huyen WHERE ma_quan='TCN'), ST_GeomFromText('POINT(106.610 10.775)', 4326)),
('Bệnh viện Đa khoa 123',   '0312345684', 'benh_vien',        'GP-2018-007', 'XLNT sinh học',           'Quận 5, TP.HCM',                 (SELECT id FROM quan_huyen WHERE ma_quan='Q5'),  ST_GeomFromText('POINT(106.670 10.750)', 4326)),
('Trường Đại học DEF',      '0312345685', 'truong_hoc',       'GP-2017-008', 'XLNT sinh học',           'Gò Vấp, TP.HCM',                 (SELECT id FROM quan_huyen WHERE ma_quan='GOV'), ST_GeomFromText('POINT(106.645 10.835)', 4326));

-- ============================================================================
-- DIEM_XA_THAI: các điểm xả thải cụ thể (ma_co_so = id co_so_xa_thai)
-- ============================================================================
INSERT INTO diem_xa_thai (ma_co_so, ten_diem_xa, luu_luong_thiet_ke, luu_luong_tiep_nhan, nguon_tiep_nhan, qcvn_ap_dung, geom) VALUES
(1, 'Điểm xả KCN Tân Bình - Cống A',   500.0, 300.0, 'Sông Sài Gòn',    'QCVN_40:2011', ST_GeomFromText('POINT(106.665 10.805)', 4326)),
(2, 'Điểm xả KCN Tân Tạo - Cống B',    800.0, 150.0, 'Kênh Tàu Hủ',     'QCVN_40:2011', ST_GeomFromText('POINT(106.592 10.708)', 4326)),
(3, 'Điểm xả KCN Linh Trung - Kênh C', 1200.0, 80.0, 'Sông Nhiêu Lộc',  'QCVN_40:2011', ST_GeomFromText('POINT(106.762 10.858)', 4326)),
(4, 'Điểm xả KCN Hiệp Phước - Mương D',6000.0, 400.0, 'Sông Thị Vải',   'QCVN_40:2011', ST_GeomFromText('POINT(106.792 10.718)', 4326)),
(5, 'Điểm xả Cơ sở chế biến ABC',       500.0, 120.0, 'Kênh Lò Gốm',     'QCVN_40:2011', ST_GeomFromText('POINT(106.632 10.723)', 4326)),
(6, 'Điểm xả Nhà máy dệt XYZ',         800.0, 200.0, 'Kênh Thị Nghè',   'QCVN_40:2011', ST_GeomFromText('POINT(106.612 10.773)', 4326)),
(7, 'Điểm xả Bệnh viện 123',           200.0, NULL,  'Kênh Bến Nghé',   'QCVN_14:2008', ST_GeomFromText('POINT(106.672 10.748)', 4326)),
(8, 'Điểm xả Trường ĐH DEF',           150.0, NULL,  'Kênh Thị Nghè',   'QCVN_14:2008', ST_GeomFromText('POINT(106.647 10.833)', 4326));

-- ============================================================================
-- NGUOI_DUNG: tài khoản phân quyền (mat_khau_hash = bcrypt của 'admin123')
-- ============================================================================
INSERT INTO nguoi_dung (ten_dang_nhap, mat_khau_hash, ho_ten, email, so_dien_thoai, quan_huyen_id, vai_tro) VALUES
('admin',      '$2b$12$vWpNJx3kWVYSmScuxzi8BeZSLVtYoG2THnaYPrJbGnv6pq.24l9tS', 'Quản trị viên',       'admin@webgis.vn',      '0900000001', NULL, 'ROLE_ADMIN'),
('inspector1', '$2b$12$vWpNJx3kWVYSmScuxzi8BeZSLVtYoG2THnaYPrJbGnv6pq.24l9tS', 'Nguyễn Văn Thanh Tra', 'inspector1@webgis.vn', '0900000002', (SELECT id FROM quan_huyen WHERE ma_quan='TC'), 'ROLE_INSPECTOR'),
('citizen1',   '$2b$12$vWpNJx3kWVYSmScuxzi8BeZSLVtYoG2THnaYPrJbGnv6pq.24l9tS', 'Người Dân 1',          'citizen1@example.com', '0900000004', NULL, 'ROLE_CITIZEN');

-- ============================================================================
-- QUAN_TRAC_MOI_TRUONG: chuỗi dữ liệu 2020-2026 theo điểm xả (diem_xa_id)
-- ============================================================================
INSERT INTO quan_trac_moi_truong (diem_xa_id, thoi_gian_do, ph, bod5, cod, tss, nh4_plus, trang_thai_qcvn, ghi_chu) VALUES
-- Điểm 1 (KCN Tân Bình, QCVN40): nhiều lần vượt COD
(1, '2024-01-15 08:00', 7.2, 65.3, 180.5, 120.4, 25.0, 'VI_PHAM', 'Vượt COD'),
(1, '2024-02-15 08:00', 7.0, 55.8, 145.2,  95.6, 20.0, 'DAT',     NULL),
(1, '2024-03-15 08:00', 7.5, 60.2, 165.8, 110.3, 22.0, 'VI_PHAM', 'Tiệm cận ngưỡng BOD5'),
-- Điểm 2 (KCN Tân Tạo)
(2, '2024-01-15 08:00', 7.1, 45.2, 120.5,  85.6, 15.0, 'DAT',     NULL),
(2, '2024-02-15 08:00', 7.3, 50.5, 135.8,  92.4, 18.0, 'CANH_BAO', NULL),
-- Điểm 3 (KCN Linh Trung)
(3, '2024-01-15 08:00', 7.0, 70.5, 200.3, 130.8, 30.0, 'VI_PHAM', 'Vượt nhiều chỉ số'),
-- Điểm 5 (chế biến thực phẩm)
(5, '2024-01-15 08:00', 7.2, 40.2, 110.5,  75.4, 12.0, 'DAT',     NULL),
-- Điểm 7 (Bệnh viện, QCVN14)
(7, '2024-01-15 08:00', 7.5, 25.5,  80.5,  35.2,  8.0, 'DAT',     NULL),
-- Điểm 8 (Trường ĐH, QCVN14)
(8, '2024-01-15 08:00', 7.1, 30.0,  95.0,  45.0,  6.0, 'CANH_BAO', NULL);

-- ============================================================================
-- PHAN_ANH_CONG_DONG: phản ánh người dân (geom từ tọa độ)
-- ============================================================================
INSERT INTO phan_anh_cong_dong (ten_nguoi_gui, so_dien_thoai, dia_chi, noi_dung, loai_phan_anh, muc_do_uu_tien, trang_thai, thoi_gian, geom) VALUES
('Nguyễn Văn A', '0901234567', 'Quận 1, TP.HCM',       'Nước sông có mùi hôi nồng nặc vào buổi sáng',        'nuoc_o_nhiem', 'cao',        'tiep_nhan', '2024-01-15 09:00', ST_GeomFromText('POINT(106.7009 10.7769)', 4326)),
('Trần Thị B',   '0902345678', 'Bình Thạnh, TP.HCM',    'Chất thải bị đổ trực tiếp xuống sông',                'chat_thai',    'khan_cap',   'phan_cong', '2024-01-16 09:00', ST_GeomFromText('POINT(106.7050 10.7900)', 4326)),
('Lê Văn C',     '0903456789', 'Gò Vấp, TP.HCM',        'Màu nước sông bất thường, đục ngầu',                 'mau_nuoc',     'trung_binh', 'tiep_nhan', '2024-01-17 09:00', ST_GeomFromText('POINT(106.6800 10.8400)', 4326)),
('Phạm Thị D',   '0904567890', 'Tân Bình, TP.HCM',      'Khu công nghiệp xả nước thải có mùi hóa chất',       'nuoc_o_nhiem', 'cao',        'xu_ly',     '2024-01-18 09:00', ST_GeomFromText('POINT(106.6500 10.7900)', 4326)),
('Hoàng Văn E',  '0905678901', 'Quận 5, TP.HCM',        'Nước giếng có mùi tanh',                              'nuoc_o_nhiem', 'trung_binh', 'dong',      '2024-01-19 09:00', ST_GeomFromText('POINT(106.6600 10.7500)', 4326));

-- ============================================================================
-- NDWI_THEO_THANG: chuỗi NDWI theo điểm xả (diem_xa_id, nam, thang)
-- ============================================================================
INSERT INTO ndwi_theo_thang (diem_xa_id, nam, thang, ndwi_mean, ndwi_median, cloud_cover, so_anh) VALUES
(1, 2024, 1, 0.25, 0.28, 15.5, 12),
(1, 2024, 2, 0.22, 0.25, 20.3, 10),
(1, 2024, 3, 0.18, 0.20, 25.7,  8),
(1, 2024, 4, 0.15, 0.17, 30.2,  6),
(2, 2024, 1, 0.30, 0.32, 10.5, 14),
(2, 2024, 2, 0.28, 0.30, 12.3, 11),
(3, 2024, 1, 0.10, 0.12, 20.5,  9),
(3, 2024, 2, 0.08, 0.10, 25.3,  7),
(3, 2024, 3, 0.05, 0.07, 30.7,  5);

-- ============================================================================
-- PHIEN_BAN_QCVN: cấu hình quy chuẩn (giá trị C theo cột A/B)
-- ============================================================================
INSERT INTO phien_ban_qcvn (qcvn_code, ten_qcvn, loai_nuoc_thai, thong_tu_ban_hanh, ngay_hieu_luc, cot_ap_dung, chi_so, he_so_kq, he_so_kf) VALUES
('QCVN_40:2011', 'QCVN 40:2011/BTNMT - Nuoc thai cong nghiep', 'cong_nghiep', 'QĐ 33/2011/QĐ-BTNMT', '2011-12-29', 'B',
'{"ph": {"A": [6,9], "B": [5.5,9]}, "bod5": {"A": 30, "B": 50}, "cod": {"A": 75, "B": 150}, "tss": {"A": 50, "B": 100}, "nh4_plus": {"A": 5, "B": 10}}',
'{"Q<=50": 0.9, "50<Q<=200": 1.0, "200<Q<=500": 1.1, "Q>500": 1.2}',
'{"F<=50": 1.2, "50<F<=500": 1.1, "500<F<=5000": 1.0, "F>5000": 0.9}'),
('QCVN_14:2008', 'QCVN 14:2008/BTNMT - Nuoc thai sinh hoat', 'sinh_hoat', 'QĐ 08/2008/QĐ-BTNMT', '2008-03-26', 'B',
'{"ph": {"A": [5,9], "B": [5,9]}, "bod5": {"A": 30, "B": 50}, "cod": {"A": 75, "B": 150}, "tss": {"A": 50, "B": 100}, "nh4_plus": {"A": 5, "B": 10}}',
NULL, NULL);
