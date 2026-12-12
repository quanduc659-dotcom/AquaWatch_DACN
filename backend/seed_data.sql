-- ============================================================
-- AquaWatch HCMC - Seed Data
-- Encoding: UTF-8
-- ============================================================
SET client_encoding = 'UTF8';

-- ============================================================
-- 1. CƠ SỞ XẢ THẢI (25 cơ sở) + ĐIỂM XẢ THẢI (25 điểm)
-- ============================================================

-- Insert co_so_xa_thai trước, dùng CTE để lấy id cho diem_xa_thai

WITH ins_coso AS (
  INSERT INTO co_so_xa_thai
    (ten_co_so, ma_so_thue, loai_hinh_sx, giay_phep, cong_nghe_xu_ly, dia_chi, quan_huyen_id, geom, trang_thai)
  VALUES
    -- 1. Dệt nhuộm - Bình Chánh (hoat_dong)
    (N'Công ty TNHH Dệt Nhuộm Phương Nam',   '0300123401', N'Dệt nhuộm',              'GP-MT-2019-001', N'Hệ thống XLNT sinh học hiếu khí',   N'Lô B5, KCN Vĩnh Lộc, Bình Chánh',      5,  ST_SetSRID(ST_MakePoint(106.5720, 10.7210), 4326), 'hoat_dong'),
    -- 2. Chế biến thủy sản - Bình Thạnh (hoat_dong)
    (N'Công ty CP Thủy Sản Sài Gòn',          '0300123402', N'Chế biến thủy sản',       'GP-MT-2018-002', N'XLNT kỵ khí + hiếu khí',             N'280 Xô Viết Nghệ Tĩnh, Bình Thạnh',    1,  ST_SetSRID(ST_MakePoint(106.7120, 10.8100), 4326), 'hoat_dong'),
    -- 3. Hóa chất - Quận 9 (cũ)/TP.Thủ Đức (hoat_dong)
    (N'Công ty TNHH Hóa Chất Đông Dương',     '0300123403', N'Sản xuất hóa chất',       'GP-MT-2020-003', N'Trung hòa hóa học + lắng',           N'Đường D1, KCN Linh Trung II, Thủ Đức', 22, ST_SetSRID(ST_MakePoint(106.8420, 10.8730), 4326), 'hoat_dong'),
    -- 4. Chế biến thực phẩm - Hóc Môn (hoat_dong)
    (N'Công ty TNHH Chế Biến Thực Phẩm Việt', '0300123404', N'Chế biến thực phẩm',      'GP-MT-2021-004', N'Biogas + hồ sinh học',               N'TL 9, KCN Đông Nam, Hóc Môn',          11, ST_SetSRID(ST_MakePoint(106.6210, 10.8890), 4326), 'hoat_dong'),
    -- 5. Cao su - Củ Chi (hoat_dong)
    (N'Xí nghiệp Chế Biến Cao Su Củ Chi',     '0300123405', N'Chế biến cao su',         'GP-MT-2017-005', N'XLNT kỵ khí UASB + aerotank',        N'ĐT 743, Thái Mỹ, Củ Chi',              12, ST_SetSRID(ST_MakePoint(106.5450, 10.9820), 4326), 'hoat_dong'),
    -- 6. Giấy - Bình Dương giáp ranh (canh_bao)
    (N'Nhà máy Giấy Phương Đông',             '0300123406', N'Sản xuất giấy',           'GP-MT-2016-006', N'Lắng + oxy hóa Fenton',              N'QL1A, Tân Thới Hiệp, Quận 12',         7,  ST_SetSRID(ST_MakePoint(106.6530, 10.8640), 4326), 'canh_bao'),
    -- 7. KCN Tân Bình (hoat_dong)
    (N'Công ty TNHH SX Điện Tử Tân Bình',    '0300123407', N'Sản xuất điện tử',        'GP-MT-2022-007', N'XLNT hóa lý kết hợp sinh học',       N'Lô 7, KCN Tân Bình, Tân Phú',          4,  ST_SetSRID(ST_MakePoint(106.6260, 10.8030), 4326), 'hoat_dong'),
    -- 8. KCN Hiệp Phước - Nhà Bè (hoat_dong)
    (N'Công ty CP Nhựa Hiệp Phước',          '0300123408', N'Sản xuất nhựa',           'GP-MT-2020-008', N'Lắng cơ học + xử lý sinh học',       N'KCN Hiệp Phước, Nhà Bè',               16, ST_SetSRID(ST_MakePoint(106.7210, 10.6710), 4326), 'hoat_dong'),
    -- 9. Linh Trung - Thủ Đức (hoat_dong)
    (N'Công ty TNHH May Mặc Linh Trung',     '0300123409', N'May mặc - dệt nhuộm',     'GP-MT-2019-009', N'Keo tụ + lắng + sinh học',           N'Lô 25, KCN Linh Trung I, Thủ Đức',     22, ST_SetSRID(ST_MakePoint(106.8310, 10.8680), 4326), 'hoat_dong'),
    -- 10. Chế biến thực phẩm - Quận 8 (canh_bao)
    (N'Cơ Sở Chế Biến Hải Sản Quận 8',      '0300123410', N'Chế biến hải sản',        'GP-MT-2015-010', N'Hệ thống thoát nước nội bộ',         N'126 Phạm Thế Hiển, Quận 8',            18, ST_SetSRID(ST_MakePoint(106.6680, 10.7420), 4326), 'canh_bao'),
    -- 11. Hóa chất - Quận 12 (dinh_chi)
    (N'Công ty TNHH Sơn Việt Thắng',         '0300123411', N'Sản xuất sơn',            'GP-MT-2014-011', N'Chưa đầy đủ hệ thống XLNT',          N'46 Nguyễn Ảnh Thủ, Quận 12',           7,  ST_SetSRID(ST_MakePoint(106.6410, 10.8710), 4326), 'dinh_chi'),
    -- 12. Dệt nhuộm - Gò Vấp (hoat_dong)
    (N'Công ty TNHH Dệt Kim Hà Nội TPHCM',  '0300123412', N'Dệt kim',                 'GP-MT-2021-012', N'Coagulation SBR',                    N'15 Nguyễn Kiệm, Gò Vấp',               13, ST_SetSRID(ST_MakePoint(106.6820, 10.8360), 4326), 'hoat_dong'),
    -- 13. Thủy sản - Bình Chánh (hoat_dong)
    (N'Nhà Máy Chế Biến Cá Xuất Khẩu Bình Chánh', '0300123413', N'Chế biến thủy sản', 'GP-MT-2022-013', N'SBR + khử trùng UV',                 N'Lô C3 KCN Vĩnh Lộc A, Bình Chánh',    5,  ST_SetSRID(ST_MakePoint(106.5810, 10.7380), 4326), 'hoat_dong'),
    -- 14. KCN Hiệp Phước - nhà máy giấy (canh_bao)
    (N'Công ty Giấy Hiệp Phước',             '0300123414', N'Sản xuất giấy bìa',       'GP-MT-2018-014', N'Tuyển nổi + lắng sinh học',          N'KCN Hiệp Phước giai đoạn 2, Nhà Bè',  16, ST_SetSRID(ST_MakePoint(106.7310, 10.6630), 4326), 'canh_bao'),
    -- 15. Hóa chất - Bình Tân (hoat_dong)
    (N'Công ty CP Hóa Dược Phẩm Bình Tân',  '0300123415', N'Sản xuất dược phẩm',      'GP-MT-2020-015', N'Hệ thống XLNT dược phẩm đạt chuẩn',  N'Lô K18, KCN Vĩnh Lộc, Bình Tân',       6,  ST_SetSRID(ST_MakePoint(106.5890, 10.7560), 4326), 'hoat_dong'),
    -- 16. Chế biến thực phẩm - Hóc Môn 2 (hoat_dong)
    (N'Công ty TNHH SX Nước Giải Khát Hóc Môn', '0300123416', N'Nước giải khát',      'GP-MT-2021-016', N'Hệ thống lắng + lọc sinh học',       N'185 Phan Văn Hớn, Hóc Môn',            11, ST_SetSRID(ST_MakePoint(106.6350, 10.8780), 4326), 'hoat_dong'),
    -- 17. Dệt nhuộm - Thủ Đức (dinh_chi)
    (N'Cơ Sở Nhuộm Vải Thủ Đức',            '0300123417', N'Nhuộm vải',               'GP-MT-2013-017', N'Không có hệ thống XLNT',             N'47 Kha Vạn Cân, Thủ Đức',              22, ST_SetSRID(ST_MakePoint(106.7640, 10.8450), 4326), 'dinh_chi'),
    -- 18. Cao su - Củ Chi 2 (hoat_dong)
    (N'Nông trường Cao Su An Nhơn Tây',      '0300123418', N'Sơ chế cao su',           'GP-MT-2019-018', N'Hồ sinh học + phun mưa',             N'Xã An Nhơn Tây, Củ Chi',               12, ST_SetSRID(ST_MakePoint(106.5230, 10.9430), 4326), 'hoat_dong'),
    -- 19. Thực phẩm - Quận 12 (hoat_dong)
    (N'Công ty CP Mì Ăn Liền Vifon Quận 12','0300123419', N'Chế biến thực phẩm',      'GP-MT-2020-019', N'Hệ thống kỵ khí + hiếu khí 2 bậc',  N'265 Lê Thị Riêng, Quận 12',            7,  ST_SetSRID(ST_MakePoint(106.6490, 10.8560), 4326), 'hoat_dong'),
    -- 20. Nhựa - Bình Dương giáp Thủ Đức (hoat_dong)
    (N'Công ty TNHH Nhựa Hà Nội TPHCM',    '0300123420', N'Gia công nhựa',            'GP-MT-2021-020', N'Lắng + trung hòa + vi sinh',         N'KCN Linh Trung III, Thủ Đức',           22, ST_SetSRID(ST_MakePoint(106.8510, 10.8810), 4326), 'hoat_dong'),
    -- 21. Hóa chất - Nhà Bè (canh_bao)
    (N'Công ty TNHH Hóa Dầu Nhà Bè',       '0300123421', N'Lọc hóa dầu',             'GP-MT-2017-021', N'Hệ thống tách dầu API + lắng',       N'Đường Nguyễn Bình, Nhà Bè',            16, ST_SetSRID(ST_MakePoint(106.7050, 10.6830), 4326), 'canh_bao'),
    -- 22. Thủy sản - Cần Giờ (hoat_dong)
    (N'HTX Nuôi Trồng Thủy Sản Cần Giờ',   '0300123422', N'Nuôi trồng thủy sản',     'GP-MT-2022-022', N'Ao lắng sinh học tự nhiên',          N'Thị trấn Cần Thạnh, Cần Giờ',          17, ST_SetSRID(ST_MakePoint(106.9540, 10.6410), 4326), 'hoat_dong'),
    -- 23. Giấy - Bình Thạnh (hoat_dong)
    (N'Xưởng Tái Chế Giấy Bình Thạnh',     '0300123423', N'Tái chế giấy',            'GP-MT-2020-023', N'Lắng + tuyển nổi DAF',               N'52 Nơ Trang Long, Bình Thạnh',          1,  ST_SetSRID(ST_MakePoint(106.6950, 10.8260), 4326), 'hoat_dong'),
    -- 24. Chế biến thực phẩm - Tân Bình (hoat_dong)
    (N'Công ty CP Chế Biến Thịt Vissan',    '0300123424', N'Chế biến thịt',           'GP-MT-2018-024', N'Lắng + hiếu khí + hồ sinh thái',    N'420 Nơ Trang Long, Tân Bình',           3,  ST_SetSRID(ST_MakePoint(106.6400, 10.8010), 4326), 'hoat_dong'),
    -- 25. KCN Tân Bình - điện tử (canh_bao)
    (N'Công ty TNHH Linh Kiện Điện Tử Toàn Cầu', '0300123425', N'Lắp ráp điện tử',  'GP-MT-2016-025', N'XLNT kim loại nặng + lắng hóa học',  N'Lô 12B, KCN Tân Bình mở rộng, Tân Phú',4,  ST_SetSRID(ST_MakePoint(106.6180, 10.7980), 4326), 'canh_bao')
  ON CONFLICT DO NOTHING
  RETURNING id, ten_co_so
)
INSERT INTO diem_xa_thai
  (ma_co_so, ten_diem_xa, luu_luong_thiet_ke, luu_luong_tiep_nhan, nguon_tiep_nhan, qcvn_ap_dung, geom, trang_thai)
SELECT
  c.id,
  'Điểm xả - ' || c.ten_co_so,
  v.luu_luong_thiet_ke,
  v.luu_luong_tiep_nhan,
  v.nguon_tiep_nhan,
  'QCVN_40:2011',
  v.geom,
  v.trang_thai
FROM ins_coso c
JOIN (VALUES
  (N'Công ty TNHH Dệt Nhuộm Phương Nam',           500.0,  0.006,  N'Kênh Thầy Cai',           ST_SetSRID(ST_MakePoint(106.5718, 10.7208), 4326), 'hoat_dong'),
  (N'Công ty CP Thủy Sản Sài Gòn',                  350.0,  0.004,  N'Kênh Nhiêu Lộc',          ST_SetSRID(ST_MakePoint(106.7118, 10.8098), 4326), 'hoat_dong'),
  (N'Công ty TNHH Hóa Chất Đông Dương',             200.0,  0.002,  N'Suối Xuân Trường',        ST_SetSRID(ST_MakePoint(106.8418, 10.8728), 4326), 'hoat_dong'),
  (N'Công ty TNHH Chế Biến Thực Phẩm Việt',         600.0,  0.007,  N'Kênh Hóc Môn',            ST_SetSRID(ST_MakePoint(106.6208, 10.8888), 4326), 'hoat_dong'),
  (N'Xí nghiệp Chế Biến Cao Su Củ Chi',              250.0,  0.003,  N'Sông Sài Gòn đoạn Củ Chi',ST_SetSRID(ST_MakePoint(106.5448, 10.9818), 4326), 'hoat_dong'),
  (N'Nhà máy Giấy Phương Đông',                      800.0,  0.009,  N'Kênh Thầy Cai nhánh 2',  ST_SetSRID(ST_MakePoint(106.6528, 10.8638), 4326), 'canh_bao'),
  (N'Công ty TNHH SX Điện Tử Tân Bình',             150.0,  0.002,  N'Kênh Tham Lương',         ST_SetSRID(ST_MakePoint(106.6258, 10.8028), 4326), 'hoat_dong'),
  (N'Công ty CP Nhựa Hiệp Phước',                   300.0,  0.003,  N'Sông Nhà Bè',             ST_SetSRID(ST_MakePoint(106.7208, 10.6708), 4326), 'hoat_dong'),
  (N'Công ty TNHH May Mặc Linh Trung',              400.0,  0.005,  N'Suối Linh',               ST_SetSRID(ST_MakePoint(106.8308, 10.8678), 4326), 'hoat_dong'),
  (N'Cơ Sở Chế Biến Hải Sản Quận 8',               100.0,  0.001,  N'Kênh Đôi',                ST_SetSRID(ST_MakePoint(106.6678, 10.7418), 4326), 'canh_bao'),
  (N'Công ty TNHH Sơn Việt Thắng',                  180.0,  0.002,  N'Rạch Bàu Trâu',           ST_SetSRID(ST_MakePoint(106.6408, 10.8708), 4326), 'dinh_chi'),
  (N'Công ty TNHH Dệt Kim Hà Nội TPHCM',            220.0,  0.003,  N'Kênh Nhiêu Lộc nhánh',   ST_SetSRID(ST_MakePoint(106.6818, 10.8358), 4326), 'hoat_dong'),
  (N'Nhà Máy Chế Biến Cá Xuất Khẩu Bình Chánh',    750.0,  0.009,  N'Kênh An Hạ',              ST_SetSRID(ST_MakePoint(106.5808, 10.7378), 4326), 'hoat_dong'),
  (N'Công ty Giấy Hiệp Phước',                      900.0,  0.010,  N'Sông Nhà Bè nhánh 2',    ST_SetSRID(ST_MakePoint(106.7308, 10.6628), 4326), 'canh_bao'),
  (N'Công ty CP Hóa Dược Phẩm Bình Tân',            120.0,  0.001,  N'Rạch Bến Mương',          ST_SetSRID(ST_MakePoint(106.5888, 10.7558), 4326), 'hoat_dong'),
  (N'Công ty TNHH SX Nước Giải Khát Hóc Môn',      280.0,  0.003,  N'Sông Hóc Môn',            ST_SetSRID(ST_MakePoint(106.6348, 10.8778), 4326), 'hoat_dong'),
  (N'Cơ Sở Nhuộm Vải Thủ Đức',                      90.0,  0.001,  N'Suối Xuân Hiệp',          ST_SetSRID(ST_MakePoint(106.7638, 10.8448), 4326), 'dinh_chi'),
  (N'Nông trường Cao Su An Nhơn Tây',               160.0,  0.002,  N'Suối Bà Lớn',             ST_SetSRID(ST_MakePoint(106.5228, 10.9428), 4326), 'hoat_dong'),
  (N'Công ty CP Mì Ăn Liền Vifon Quận 12',          450.0,  0.005,  N'Kênh Tham Lương đoạn 12',ST_SetSRID(ST_MakePoint(106.6488, 10.8558), 4326), 'hoat_dong'),
  (N'Công ty TNHH Nhựa Hà Nội TPHCM',              330.0,  0.004,  N'Suối Linh nhánh',         ST_SetSRID(ST_MakePoint(106.8508, 10.8808), 4326), 'hoat_dong'),
  (N'Công ty TNHH Hóa Dầu Nhà Bè',                 700.0,  0.008,  N'Sông Phú Xuân',           ST_SetSRID(ST_MakePoint(106.7048, 10.6828), 4326), 'canh_bao'),
  (N'HTX Nuôi Trồng Thủy Sản Cần Giờ',             200.0,  0.002,  N'Vịnh Gành Rái',           ST_SetSRID(ST_MakePoint(106.9538, 10.6408), 4326), 'hoat_dong'),
  (N'Xưởng Tái Chế Giấy Bình Thạnh',               140.0,  0.002,  N'Kênh Nhiêu Lộc-TN',      ST_SetSRID(ST_MakePoint(106.6948, 10.8258), 4326), 'hoat_dong'),
  (N'Công ty CP Chế Biến Thịt Vissan',              650.0,  0.008,  N'Kênh Tẻ',                 ST_SetSRID(ST_MakePoint(106.6398, 10.8008), 4326), 'hoat_dong'),
  (N'Công ty TNHH Linh Kiện Điện Tử Toàn Cầu',     175.0,  0.002,  N'Kênh Tham Lương đoạn TB',ST_SetSRID(ST_MakePoint(106.6178, 10.7978), 4326), 'canh_bao')
) AS v(ten_co_so, luu_luong_thiet_ke, luu_luong_tiep_nhan, nguon_tiep_nhan, geom, trang_thai)
  ON c.ten_co_so = v.ten_co_so
ON CONFLICT DO NOTHING;


-- ============================================================
-- 2. QUAN TRẮC MÔI TRƯỜNG (10 điểm × 28 kỳ = 280 bản ghi)
-- Dùng id cứng 1-10 cho diem_xa_id
-- Phân bổ: 55% DAT, 25% CANH_BAO, 20% VI_PHAM
-- QCVN 40:2011 cột B: pH 5.5-9, BOD5≤50, COD≤150, TSS≤100, NH4≤10
-- ============================================================

INSERT INTO quan_trac_moi_truong
  (diem_xa_id, thoi_gian_do, ph, bod5, cod, tss, nh4_plus, trang_thai_qcvn, ghi_chu)
VALUES
-- ===== ĐIỂM XẢ ID = 1 (Dệt Nhuộm Phương Nam) =====
-- Q1/2020
(1,'2020-03-15 09:00:00',7.2,38.5,112.0,72.0,6.5,'DAT',N'Đạt QCVN 40:2011/BTNMT cột B'),
-- Q2/2020
(1,'2020-06-20 09:00:00',6.8,45.0,138.0,88.0,8.2,'CANH_BAO',N'BOD5 và COD tiệm cận ngưỡng'),
-- Q3/2020
(1,'2020-09-18 09:00:00',6.5,32.0,95.0,60.0,4.8,'DAT',N'Đạt chuẩn'),
-- Q4/2020
(1,'2020-12-10 09:00:00',7.8,55.0,162.0,105.0,11.5,'VI_PHAM',N'Vượt ngưỡng BOD5, COD, TSS và NH4'),
-- Q1/2021
(1,'2021-03-12 09:00:00',7.1,40.0,120.0,75.0,7.0,'DAT',N'Đạt chuẩn'),
-- Q2/2021
(1,'2021-06-15 09:00:00',6.9,42.0,130.0,80.0,7.5,'DAT',N'Đạt chuẩn'),
-- Q3/2021
(1,'2021-09-20 09:00:00',6.3,48.0,145.0,95.0,9.5,'CANH_BAO',N'Tiệm cận ngưỡng nhiều chỉ số'),
-- Q4/2021
(1,'2021-12-14 09:00:00',7.5,35.0,105.0,65.0,5.5,'DAT',N'Đạt chuẩn'),
-- Q1/2022
(1,'2022-03-18 09:00:00',8.1,52.0,158.0,102.0,10.5,'VI_PHAM',N'Vượt BOD5, COD, TSS và NH4'),
-- Q2/2022
(1,'2022-06-22 09:00:00',7.3,37.0,110.0,70.0,6.0,'DAT',N'Đạt chuẩn'),
-- Q3/2022
(1,'2022-09-16 09:00:00',6.7,44.0,135.0,85.0,8.0,'CANH_BAO',N'BOD5 và COD cảnh báo'),
-- Q4/2022
(1,'2022-12-12 09:00:00',7.0,30.0,90.0,55.0,4.0,'DAT',N'Đạt chuẩn tốt'),
-- Q1/2023
(1,'2023-03-14 09:00:00',7.4,36.0,108.0,68.0,5.8,'DAT',N'Đạt chuẩn'),
-- Q2/2023
(1,'2023-06-18 09:00:00',6.6,47.0,142.0,92.0,9.2,'CANH_BAO',N'Nhiều chỉ số tiệm cận'),
-- Q3/2023
(1,'2023-09-22 09:00:00',7.2,33.0,98.0,62.0,5.0,'DAT',N'Đạt chuẩn'),
-- Q4/2023
(1,'2023-12-16 09:00:00',7.6,58.0,170.0,110.0,12.0,'VI_PHAM',N'Vi phạm nghiêm trọng'),
-- Q1/2024
(1,'2024-03-20 09:00:00',7.1,39.0,115.0,74.0,6.8,'DAT',N'Đạt chuẩn'),
-- Q2/2024
(1,'2024-06-17 09:00:00',6.9,43.0,132.0,82.0,7.8,'DAT',N'Đạt chuẩn'),
-- Q3/2024
(1,'2024-09-19 09:00:00',6.4,46.0,140.0,90.0,9.0,'CANH_BAO',N'Cảnh báo nhiều chỉ số'),
-- Q4/2024
(1,'2024-12-11 09:00:00',7.3,34.0,102.0,63.0,5.2,'DAT',N'Đạt chuẩn'),
-- Q1/2025
(1,'2025-03-13 09:00:00',7.8,40.0,120.0,76.0,7.1,'DAT',N'Đạt chuẩn'),
-- Q2/2025
(1,'2025-06-19 09:00:00',6.8,49.0,148.0,96.0,9.8,'CANH_BAO',N'Tiệm cận ngưỡng'),
-- Q3/2025
(1,'2025-09-23 09:00:00',7.0,31.0,93.0,58.0,4.5,'DAT',N'Đạt chuẩn tốt'),
-- Q4/2025
(1,'2025-12-15 09:00:00',7.5,54.0,160.0,108.0,11.0,'VI_PHAM',N'Vượt nhiều chỉ số'),
-- Q1/2026
(1,'2026-03-17 09:00:00',7.2,38.0,113.0,71.0,6.3,'DAT',N'Đạt chuẩn'),
-- Q2/2026
(1,'2026-06-16 09:00:00',6.7,44.0,136.0,86.0,8.3,'CANH_BAO',N'Cảnh báo BOD và COD'),
-- Q3/2026
(1,'2026-09-21 09:00:00',7.3,35.0,106.0,66.0,5.6,'DAT',N'Đạt chuẩn'),
-- Q4/2026
(1,'2026-12-10 09:00:00',7.0,41.0,125.0,78.0,7.2,'DAT',N'Đạt chuẩn'),

-- ===== ĐIỂM XẢ ID = 2 (Thủy Sản Sài Gòn) =====
(2,'2020-03-10 10:00:00',7.5,25.0,78.0,45.0,3.5,'DAT',N'Đạt chuẩn tốt'),
(2,'2020-06-12 10:00:00',7.2,30.0,92.0,55.0,5.0,'DAT',N'Đạt chuẩn'),
(2,'2020-09-14 10:00:00',6.8,46.0,138.0,88.0,8.5,'CANH_BAO',N'BOD5 và COD cảnh báo'),
(2,'2020-12-16 10:00:00',7.1,28.0,85.0,50.0,4.2,'DAT',N'Đạt chuẩn'),
(2,'2021-03-11 10:00:00',7.6,55.0,165.0,108.0,11.0,'VI_PHAM',N'Vi phạm nghiêm trọng'),
(2,'2021-06-13 10:00:00',7.3,32.0,96.0,58.0,5.5,'DAT',N'Đạt chuẩn'),
(2,'2021-09-15 10:00:00',7.0,42.0,128.0,80.0,7.5,'CANH_BAO',N'Nhiều chỉ số cảnh báo'),
(2,'2021-12-17 10:00:00',7.4,27.0,82.0,48.0,3.8,'DAT',N'Đạt chuẩn tốt'),
(2,'2022-03-14 10:00:00',6.9,35.0,105.0,65.0,6.0,'DAT',N'Đạt chuẩn'),
(2,'2022-06-16 10:00:00',7.2,48.0,145.0,92.0,9.5,'CANH_BAO',N'Tiệm cận ngưỡng'),
(2,'2022-09-18 10:00:00',7.5,22.0,68.0,40.0,2.8,'DAT',N'Đạt chuẩn rất tốt'),
(2,'2022-12-13 10:00:00',7.1,56.0,168.0,112.0,12.5,'VI_PHAM',N'Vượt ngưỡng nhiều chỉ số'),
(2,'2023-03-15 10:00:00',7.3,33.0,100.0,60.0,5.2,'DAT',N'Đạt chuẩn'),
(2,'2023-06-17 10:00:00',6.8,40.0,122.0,75.0,7.0,'DAT',N'Đạt chuẩn'),
(2,'2023-09-20 10:00:00',7.0,47.0,142.0,90.0,9.0,'CANH_BAO',N'BOD5 tiệm cận'),
(2,'2023-12-14 10:00:00',7.4,29.0,88.0,52.0,4.5,'DAT',N'Đạt chuẩn'),
(2,'2024-03-19 10:00:00',6.9,52.0,158.0,105.0,10.8,'VI_PHAM',N'Vi phạm'),
(2,'2024-06-14 10:00:00',7.2,36.0,108.0,68.0,6.2,'DAT',N'Đạt chuẩn'),
(2,'2024-09-16 10:00:00',7.5,43.0,130.0,82.0,7.8,'DAT',N'Đạt chuẩn'),
(2,'2024-12-18 10:00:00',6.7,49.0,148.0,94.0,9.3,'CANH_BAO',N'Cảnh báo'),
(2,'2025-03-12 10:00:00',7.3,26.0,80.0,47.0,3.6,'DAT',N'Đạt chuẩn tốt'),
(2,'2025-06-18 10:00:00',7.0,38.0,115.0,72.0,6.8,'DAT',N'Đạt chuẩn'),
(2,'2025-09-22 10:00:00',6.8,45.0,137.0,87.0,8.4,'CANH_BAO',N'Cảnh báo BOD5'),
(2,'2025-12-16 10:00:00',7.5,31.0,94.0,57.0,5.0,'DAT',N'Đạt chuẩn'),
(2,'2026-03-18 10:00:00',7.2,24.0,74.0,43.0,3.2,'DAT',N'Đạt chuẩn rất tốt'),
(2,'2026-06-20 10:00:00',6.9,54.0,163.0,109.0,11.2,'VI_PHAM',N'Vi phạm'),
(2,'2026-09-24 10:00:00',7.4,37.0,112.0,70.0,6.5,'DAT',N'Đạt chuẩn'),
(2,'2026-12-15 10:00:00',7.1,42.0,128.0,78.0,7.3,'DAT',N'Đạt chuẩn'),

-- ===== ĐIỂM XẢ ID = 3 (Hóa Chất Đông Dương) =====
(3,'2020-03-20 08:00:00',5.8,42.0,125.0,78.0,7.5,'CANH_BAO',N'pH thấp, cảnh báo'),
(3,'2020-06-25 08:00:00',5.3,58.0,172.0,115.0,13.0,'VI_PHAM',N'pH vi phạm, nhiều chỉ số vượt ngưỡng'),
(3,'2020-09-22 08:00:00',6.5,35.0,105.0,65.0,5.5,'DAT',N'Đạt chuẩn'),
(3,'2020-12-18 08:00:00',7.2,30.0,90.0,55.0,4.0,'DAT',N'Đạt chuẩn tốt'),
(3,'2021-03-16 08:00:00',6.8,38.0,115.0,72.0,6.5,'DAT',N'Đạt chuẩn'),
(3,'2021-06-21 08:00:00',5.6,46.0,140.0,88.0,8.8,'CANH_BAO',N'pH tiệm cận giới hạn dưới'),
(3,'2021-09-17 08:00:00',7.0,32.0,98.0,60.0,4.8,'DAT',N'Đạt chuẩn'),
(3,'2021-12-15 08:00:00',7.3,55.0,165.0,110.0,11.5,'VI_PHAM',N'BOD5, COD, TSS và NH4 vượt ngưỡng'),
(3,'2022-03-21 08:00:00',6.7,40.0,120.0,75.0,7.0,'DAT',N'Đạt chuẩn'),
(3,'2022-06-23 08:00:00',5.7,44.0,135.0,85.0,8.5,'CANH_BAO',N'pH thấp cảnh báo'),
(3,'2022-09-20 08:00:00',7.1,28.0,85.0,50.0,3.5,'DAT',N'Đạt chuẩn tốt'),
(3,'2022-12-15 08:00:00',6.9,36.0,108.0,68.0,6.0,'DAT',N'Đạt chuẩn'),
(3,'2023-03-16 08:00:00',5.5,48.0,145.0,92.0,9.5,'CANH_BAO',N'pH đúng ngưỡng giới hạn'),
(3,'2023-06-21 08:00:00',7.2,25.0,76.0,45.0,3.0,'DAT',N'Đạt chuẩn rất tốt'),
(3,'2023-09-18 08:00:00',6.8,52.0,158.0,105.0,11.0,'VI_PHAM',N'Vi phạm COD, TSS, NH4'),
(3,'2023-12-19 08:00:00',7.0,33.0,100.0,62.0,5.2,'DAT',N'Đạt chuẩn'),
(3,'2024-03-14 08:00:00',6.6,41.0,124.0,77.0,7.2,'DAT',N'Đạt chuẩn'),
(3,'2024-06-19 08:00:00',5.6,47.0,142.0,90.0,9.2,'CANH_BAO',N'pH tiệm cận, nhiều chỉ số cảnh báo'),
(3,'2024-09-21 08:00:00',7.3,29.0,88.0,53.0,4.2,'DAT',N'Đạt chuẩn'),
(3,'2024-12-16 08:00:00',6.9,56.0,168.0,112.0,12.0,'VI_PHAM',N'Vi phạm nghiêm trọng'),
(3,'2025-03-18 08:00:00',7.1,37.0,112.0,70.0,6.3,'DAT',N'Đạt chuẩn'),
(3,'2025-06-20 08:00:00',6.5,43.0,130.0,82.0,7.8,'DAT',N'Đạt chuẩn'),
(3,'2025-09-24 08:00:00',5.8,46.0,140.0,88.0,9.0,'CANH_BAO',N'pH thấp cảnh báo'),
(3,'2025-12-17 08:00:00',7.2,32.0,96.0,58.0,5.0,'DAT',N'Đạt chuẩn'),
(3,'2026-03-19 08:00:00',7.0,38.0,115.0,72.0,6.6,'DAT',N'Đạt chuẩn'),
(3,'2026-06-22 08:00:00',5.5,49.0,148.0,95.0,9.8,'CANH_BAO',N'Nhiều chỉ số tiệm cận'),
(3,'2026-09-18 08:00:00',7.4,27.0,82.0,48.0,3.8,'DAT',N'Đạt chuẩn tốt'),
(3,'2026-12-12 08:00:00',6.8,34.0,102.0,63.0,5.5,'DAT',N'Đạt chuẩn'),

-- ===== ĐIỂM XẢ ID = 4 (Thực Phẩm Việt) =====
(4,'2020-03-25 09:30:00',7.5,28.0,85.0,50.0,4.0,'DAT',N'Đạt chuẩn tốt'),
(4,'2020-06-28 09:30:00',7.2,44.0,133.0,83.0,7.8,'CANH_BAO',N'BOD5 và COD cảnh báo'),
(4,'2020-09-24 09:30:00',7.0,32.0,97.0,60.0,5.0,'DAT',N'Đạt chuẩn'),
(4,'2020-12-21 09:30:00',6.8,52.0,157.0,103.0,10.5,'VI_PHAM',N'Vượt BOD5, COD, TSS, NH4'),
(4,'2021-03-18 09:30:00',7.3,35.0,106.0,65.0,5.8,'DAT',N'Đạt chuẩn'),
(4,'2021-06-24 09:30:00',7.1,40.0,120.0,75.0,7.0,'DAT',N'Đạt chuẩn'),
(4,'2021-09-21 09:30:00',6.9,47.0,142.0,90.0,9.0,'CANH_BAO',N'Nhiều chỉ số tiệm cận'),
(4,'2021-12-19 09:30:00',7.4,25.0,76.0,45.0,3.2,'DAT',N'Đạt chuẩn rất tốt'),
(4,'2022-03-22 09:30:00',7.6,55.0,165.0,108.0,11.5,'VI_PHAM',N'Vi phạm'),
(4,'2022-06-20 09:30:00',7.2,30.0,92.0,55.0,4.5,'DAT',N'Đạt chuẩn'),
(4,'2022-09-22 09:30:00',6.8,43.0,130.0,80.0,7.5,'CANH_BAO',N'Cảnh báo BOD5 và COD'),
(4,'2022-12-20 09:30:00',7.1,27.0,82.0,48.0,3.8,'DAT',N'Đạt chuẩn tốt'),
(4,'2023-03-21 09:30:00',7.3,38.0,115.0,72.0,6.5,'DAT',N'Đạt chuẩn'),
(4,'2023-06-19 09:30:00',7.0,45.0,137.0,86.0,8.5,'CANH_BAO',N'Tiệm cận nhiều chỉ số'),
(4,'2023-09-25 09:30:00',7.5,29.0,88.0,52.0,4.2,'DAT',N'Đạt chuẩn'),
(4,'2023-12-18 09:30:00',6.7,57.0,170.0,113.0,12.2,'VI_PHAM',N'Vi phạm nghiêm trọng'),
(4,'2024-03-25 09:30:00',7.2,34.0,102.0,63.0,5.5,'DAT',N'Đạt chuẩn'),
(4,'2024-06-21 09:30:00',7.0,41.0,124.0,77.0,7.2,'DAT',N'Đạt chuẩn'),
(4,'2024-09-23 09:30:00',6.8,48.0,145.0,92.0,9.2,'CANH_BAO',N'Cảnh báo nhiều chỉ số'),
(4,'2024-12-20 09:30:00',7.4,31.0,94.0,57.0,5.0,'DAT',N'Đạt chuẩn'),
(4,'2025-03-24 09:30:00',7.6,37.0,112.0,70.0,6.3,'DAT',N'Đạt chuẩn'),
(4,'2025-06-23 09:30:00',6.9,46.0,140.0,88.0,8.8,'CANH_BAO',N'Tiệm cận ngưỡng'),
(4,'2025-09-27 09:30:00',7.3,26.0,79.0,46.0,3.5,'DAT',N'Đạt chuẩn rất tốt'),
(4,'2025-12-22 09:30:00',7.0,53.0,160.0,106.0,11.0,'VI_PHAM',N'Vi phạm'),
(4,'2026-03-24 09:30:00',7.5,36.0,108.0,68.0,6.0,'DAT',N'Đạt chuẩn'),
(4,'2026-06-26 09:30:00',7.1,43.0,130.0,81.0,7.6,'DAT',N'Đạt chuẩn'),
(4,'2026-09-22 09:30:00',6.8,47.0,143.0,91.0,9.1,'CANH_BAO',N'Cảnh báo BOD5 và COD'),
(4,'2026-12-16 09:30:00',7.3,33.0,100.0,62.0,5.3,'DAT',N'Đạt chuẩn'),

-- ===== ĐIỂM XẢ ID = 5 (Cao Su Củ Chi) =====
(5,'2020-03-22 07:30:00',6.2,46.0,140.0,88.0,9.0,'CANH_BAO',N'pH thấp, COD cảnh báo'),
(5,'2020-06-18 07:30:00',5.8,55.0,168.0,112.0,12.5,'VI_PHAM',N'pH vi phạm, COD và NH4 vượt ngưỡng'),
(5,'2020-09-20 07:30:00',6.8,38.0,115.0,72.0,6.5,'DAT',N'Đạt chuẩn'),
(5,'2020-12-15 07:30:00',7.0,30.0,92.0,56.0,4.5,'DAT',N'Đạt chuẩn'),
(5,'2021-03-14 07:30:00',6.5,42.0,128.0,80.0,7.8,'CANH_BAO',N'pH thấp, COD tiệm cận'),
(5,'2021-06-18 07:30:00',7.2,25.0,76.0,44.0,3.0,'DAT',N'Đạt chuẩn rất tốt'),
(5,'2021-09-16 07:30:00',6.8,35.0,106.0,65.0,5.5,'DAT',N'Đạt chuẩn'),
(5,'2021-12-20 07:30:00',5.9,52.0,160.0,108.0,11.5,'VI_PHAM',N'pH tiệm cận giới hạn, nhiều chỉ số vi phạm'),
(5,'2022-03-16 07:30:00',7.1,33.0,100.0,62.0,5.2,'DAT',N'Đạt chuẩn'),
(5,'2022-06-20 07:30:00',6.4,45.0,138.0,87.0,8.5,'CANH_BAO',N'pH thấp cảnh báo'),
(5,'2022-09-24 07:30:00',7.3,28.0,85.0,50.0,4.0,'DAT',N'Đạt chuẩn tốt'),
(5,'2022-12-18 07:30:00',6.9,37.0,112.0,70.0,6.2,'DAT',N'Đạt chuẩn'),
(5,'2023-03-20 07:30:00',6.1,48.0,145.0,92.0,9.5,'CANH_BAO',N'pH thấp, nhiều chỉ số tiệm cận'),
(5,'2023-06-22 07:30:00',7.0,32.0,97.0,59.0,5.0,'DAT',N'Đạt chuẩn'),
(5,'2023-09-26 07:30:00',6.7,56.0,170.0,114.0,12.0,'VI_PHAM',N'Vi phạm'),
(5,'2023-12-20 07:30:00',7.4,27.0,82.0,48.0,3.5,'DAT',N'Đạt chuẩn tốt'),
(5,'2024-03-18 07:30:00',6.8,40.0,122.0,76.0,7.0,'DAT',N'Đạt chuẩn'),
(5,'2024-06-24 07:30:00',5.7,47.0,142.0,90.0,9.2,'CANH_BAO',N'pH tiệm cận giới hạn dưới'),
(5,'2024-09-20 07:30:00',7.2,29.0,88.0,53.0,4.2,'DAT',N'Đạt chuẩn'),
(5,'2024-12-17 07:30:00',6.5,53.0,160.0,107.0,11.2,'VI_PHAM',N'Vi phạm'),
(5,'2025-03-21 07:30:00',7.0,36.0,108.0,68.0,6.0,'DAT',N'Đạt chuẩn'),
(5,'2025-06-25 07:30:00',6.3,44.0,133.0,83.0,8.0,'CANH_BAO',N'pH thấp cảnh báo'),
(5,'2025-09-29 07:30:00',7.3,25.0,76.0,44.0,3.0,'DAT',N'Đạt chuẩn rất tốt'),
(5,'2025-12-23 07:30:00',6.9,51.0,155.0,104.0,10.8,'VI_PHAM',N'Vi phạm COD và NH4'),
(5,'2026-03-27 07:30:00',7.1,34.0,103.0,64.0,5.5,'DAT',N'Đạt chuẩn'),
(5,'2026-06-30 07:30:00',6.5,46.0,140.0,88.0,8.7,'CANH_BAO',N'Tiệm cận nhiều ngưỡng'),
(5,'2026-09-28 07:30:00',7.4,28.0,85.0,50.0,4.0,'DAT',N'Đạt chuẩn tốt'),
(5,'2026-12-20 07:30:00',7.0,38.0,115.0,72.0,6.5,'DAT',N'Đạt chuẩn'),

-- ===== ĐIỂM XẢ ID = 6 (Giấy Phương Đông) =====
(6,'2020-03-16 11:00:00',7.8,48.0,145.0,92.0,9.5,'CANH_BAO',N'Tiệm cận nhiều ngưỡng'),
(6,'2020-06-20 11:00:00',8.2,60.0,180.0,120.0,13.5,'VI_PHAM',N'Vượt ngưỡng pH, BOD5, COD, TSS, NH4'),
(6,'2020-09-18 11:00:00',7.5,35.0,106.0,65.0,5.5,'DAT',N'Đạt chuẩn'),
(6,'2020-12-14 11:00:00',7.2,28.0,85.0,50.0,4.0,'DAT',N'Đạt chuẩn tốt'),
(6,'2021-03-19 11:00:00',7.6,42.0,128.0,80.0,7.5,'CANH_BAO',N'BOD5 và COD cảnh báo'),
(6,'2021-06-23 11:00:00',7.3,32.0,97.0,59.0,5.0,'DAT',N'Đạt chuẩn'),
(6,'2021-09-21 11:00:00',7.0,38.0,115.0,72.0,6.5,'DAT',N'Đạt chuẩn'),
(6,'2021-12-16 11:00:00',8.5,55.0,165.0,110.0,12.0,'VI_PHAM',N'pH vi phạm giới hạn trên, nhiều chỉ số vượt'),
(6,'2022-03-18 11:00:00',7.4,40.0,122.0,76.0,7.0,'DAT',N'Đạt chuẩn'),
(6,'2022-06-22 11:00:00',7.8,47.0,142.0,90.0,9.0,'CANH_BAO',N'Tiệm cận ngưỡng'),
(6,'2022-09-20 11:00:00',7.1,25.0,76.0,44.0,3.0,'DAT',N'Đạt chuẩn rất tốt'),
(6,'2022-12-17 11:00:00',7.5,34.0,103.0,63.0,5.5,'DAT',N'Đạt chuẩn'),
(6,'2023-03-22 11:00:00',7.9,46.0,140.0,88.0,8.8,'CANH_BAO',N'BOD5 và COD cảnh báo'),
(6,'2023-06-26 11:00:00',7.2,29.0,88.0,53.0,4.2,'DAT',N'Đạt chuẩn'),
(6,'2023-09-28 11:00:00',8.3,58.0,174.0,116.0,12.8,'VI_PHAM',N'pH và nhiều chỉ số vi phạm'),
(6,'2023-12-21 11:00:00',7.4,33.0,100.0,62.0,5.2,'DAT',N'Đạt chuẩn'),
(6,'2024-03-26 11:00:00',7.6,41.0,125.0,78.0,7.2,'DAT',N'Đạt chuẩn'),
(6,'2024-06-25 11:00:00',7.9,48.0,145.0,92.0,9.2,'CANH_BAO',N'Tiệm cận ngưỡng'),
(6,'2024-09-27 11:00:00',7.3,27.0,82.0,48.0,3.8,'DAT',N'Đạt chuẩn tốt'),
(6,'2024-12-22 11:00:00',8.6,54.0,162.0,108.0,11.5,'VI_PHAM',N'pH vi phạm giới hạn trên'),
(6,'2025-03-26 11:00:00',7.5,37.0,112.0,70.0,6.3,'DAT',N'Đạt chuẩn'),
(6,'2025-06-30 11:00:00',7.8,45.0,138.0,87.0,8.5,'CANH_BAO',N'Nhiều chỉ số tiệm cận'),
(6,'2025-09-30 11:00:00',7.1,30.0,92.0,56.0,4.5,'DAT',N'Đạt chuẩn'),
(6,'2025-12-24 11:00:00',7.4,51.0,155.0,104.0,10.8,'VI_PHAM',N'BOD5, COD, TSS, NH4 vi phạm'),
(6,'2026-03-30 11:00:00',7.6,35.0,106.0,66.0,5.8,'DAT',N'Đạt chuẩn'),
(6,'2026-06-28 11:00:00',7.9,46.0,140.0,88.0,8.8,'CANH_BAO',N'BOD và COD tiệm cận'),
(6,'2026-09-29 11:00:00',7.2,28.0,85.0,51.0,4.0,'DAT',N'Đạt chuẩn tốt'),
(6,'2026-12-21 11:00:00',7.5,39.0,118.0,74.0,6.8,'DAT',N'Đạt chuẩn'),

-- ===== ĐIỂM XẢ ID = 7 (Điện Tử Tân Bình) =====
(7,'2020-03-18 10:30:00',7.3,20.0,65.0,38.0,2.5,'DAT',N'Đạt chuẩn rất tốt'),
(7,'2020-06-22 10:30:00',7.0,28.0,85.0,52.0,4.5,'DAT',N'Đạt chuẩn'),
(7,'2020-09-26 10:30:00',6.8,43.0,132.0,83.0,8.0,'CANH_BAO',N'BOD5 và COD cảnh báo'),
(7,'2020-12-19 10:30:00',7.5,22.0,68.0,41.0,2.8,'DAT',N'Đạt chuẩn rất tốt'),
(7,'2021-03-23 10:30:00',7.2,30.0,92.0,56.0,4.8,'DAT',N'Đạt chuẩn'),
(7,'2021-06-27 10:30:00',6.9,45.0,137.0,87.0,8.5,'CANH_BAO',N'BOD5 và COD cảnh báo'),
(7,'2021-09-25 10:30:00',7.4,25.0,76.0,45.0,3.2,'DAT',N'Đạt chuẩn tốt'),
(7,'2021-12-22 10:30:00',7.1,52.0,158.0,105.0,11.0,'VI_PHAM',N'BOD5, COD, TSS, NH4 vi phạm'),
(7,'2022-03-25 10:30:00',7.3,32.0,98.0,60.0,5.0,'DAT',N'Đạt chuẩn'),
(7,'2022-06-29 10:30:00',7.0,42.0,128.0,80.0,7.5,'CANH_BAO',N'BOD5 và COD tiệm cận'),
(7,'2022-09-28 10:30:00',7.5,18.0,58.0,35.0,2.0,'DAT',N'Đạt chuẩn rất tốt'),
(7,'2022-12-21 10:30:00',7.2,36.0,108.0,68.0,6.0,'DAT',N'Đạt chuẩn'),
(7,'2023-03-28 10:30:00',6.8,46.0,140.0,89.0,9.0,'CANH_BAO',N'Nhiều chỉ số tiệm cận'),
(7,'2023-06-30 10:30:00',7.4,24.0,74.0,43.0,3.0,'DAT',N'Đạt chuẩn rất tốt'),
(7,'2023-09-28 10:30:00',7.1,53.0,160.0,107.0,11.5,'VI_PHAM',N'Vi phạm'),
(7,'2023-12-23 10:30:00',7.3,29.0,88.0,53.0,4.5,'DAT',N'Đạt chuẩn'),
(7,'2024-03-27 10:30:00',7.0,38.0,115.0,72.0,6.5,'DAT',N'Đạt chuẩn'),
(7,'2024-06-30 10:30:00',6.9,47.0,142.0,90.0,9.0,'CANH_BAO',N'BOD5 và COD tiệm cận'),
(7,'2024-09-30 10:30:00',7.4,21.0,65.0,39.0,2.5,'DAT',N'Đạt chuẩn rất tốt'),
(7,'2024-12-23 10:30:00',7.1,55.0,165.0,110.0,12.0,'VI_PHAM',N'Vi phạm'),
(7,'2025-03-28 10:30:00',7.3,33.0,100.0,62.0,5.2,'DAT',N'Đạt chuẩn'),
(7,'2025-06-27 10:30:00',7.0,44.0,133.0,83.0,8.0,'CANH_BAO',N'BOD5 và COD cảnh báo'),
(7,'2025-09-30 10:30:00',7.5,20.0,62.0,37.0,2.2,'DAT',N'Đạt chuẩn rất tốt'),
(7,'2025-12-26 10:30:00',7.2,51.0,155.0,104.0,10.8,'VI_PHAM',N'Vi phạm COD, TSS và NH4'),
(7,'2026-03-31 10:30:00',7.4,35.0,106.0,66.0,5.8,'DAT',N'Đạt chuẩn'),
(7,'2026-06-29 10:30:00',6.9,46.0,140.0,88.0,8.8,'CANH_BAO',N'Tiệm cận ngưỡng'),
(7,'2026-09-30 10:30:00',7.3,23.0,72.0,42.0,2.8,'DAT',N'Đạt chuẩn rất tốt'),
(7,'2026-12-22 10:30:00',7.1,37.0,112.0,70.0,6.2,'DAT',N'Đạt chuẩn'),

-- ===== ĐIỂM XẢ ID = 8 (Nhựa Hiệp Phước) =====
(8,'2020-03-28 08:30:00',7.4,34.0,103.0,64.0,5.5,'DAT',N'Đạt chuẩn'),
(8,'2020-06-26 08:30:00',7.1,46.0,140.0,88.0,9.0,'CANH_BAO',N'Tiệm cận nhiều ngưỡng'),
(8,'2020-09-28 08:30:00',6.8,30.0,92.0,56.0,4.5,'DAT',N'Đạt chuẩn'),
(8,'2020-12-23 08:30:00',7.5,52.0,158.0,105.0,11.0,'VI_PHAM',N'Vi phạm'),
(8,'2021-03-26 08:30:00',7.2,36.0,108.0,68.0,6.0,'DAT',N'Đạt chuẩn'),
(8,'2021-06-30 08:30:00',7.0,42.0,128.0,80.0,7.5,'CANH_BAO',N'BOD5 và COD tiệm cận'),
(8,'2021-09-29 08:30:00',7.4,27.0,82.0,48.0,3.8,'DAT',N'Đạt chuẩn tốt'),
(8,'2021-12-25 08:30:00',7.1,56.0,168.0,112.0,12.5,'VI_PHAM',N'Vi phạm'),
(8,'2022-03-29 08:30:00',7.3,38.0,115.0,72.0,6.5,'DAT',N'Đạt chuẩn'),
(8,'2022-06-30 08:30:00',7.0,45.0,137.0,87.0,8.5,'CANH_BAO',N'Nhiều chỉ số tiệm cận'),
(8,'2022-09-30 08:30:00',7.5,22.0,68.0,41.0,2.8,'DAT',N'Đạt chuẩn rất tốt'),
(8,'2022-12-27 08:30:00',7.2,32.0,97.0,59.0,5.0,'DAT',N'Đạt chuẩn'),
(8,'2023-03-30 08:30:00',7.0,47.0,142.0,90.0,9.0,'CANH_BAO',N'BOD5 và COD cảnh báo'),
(8,'2023-06-28 08:30:00',7.4,25.0,76.0,45.0,3.2,'DAT',N'Đạt chuẩn tốt'),
(8,'2023-09-30 08:30:00',7.1,53.0,160.0,107.0,11.5,'VI_PHAM',N'Vi phạm'),
(8,'2023-12-27 08:30:00',7.3,30.0,91.0,55.0,4.5,'DAT',N'Đạt chuẩn'),
(8,'2024-03-29 08:30:00',7.5,40.0,122.0,76.0,7.0,'DAT',N'Đạt chuẩn'),
(8,'2024-06-27 08:30:00',7.1,46.0,140.0,88.0,8.8,'CANH_BAO',N'Tiệm cận ngưỡng'),
(8,'2024-09-29 08:30:00',7.4,28.0,85.0,51.0,4.0,'DAT',N'Đạt chuẩn'),
(8,'2024-12-26 08:30:00',7.0,54.0,163.0,109.0,11.5,'VI_PHAM',N'Vi phạm'),
(8,'2025-03-31 08:30:00',7.3,35.0,106.0,66.0,5.8,'DAT',N'Đạt chuẩn'),
(8,'2025-06-29 08:30:00',7.1,44.0,133.0,83.0,8.0,'CANH_BAO',N'BOD5 và COD cảnh báo'),
(8,'2025-09-28 08:30:00',7.5,21.0,65.0,39.0,2.5,'DAT',N'Đạt chuẩn rất tốt'),
(8,'2025-12-29 08:30:00',7.2,52.0,158.0,105.0,11.0,'VI_PHAM',N'Vi phạm'),
(8,'2026-03-28 08:30:00',7.4,37.0,112.0,70.0,6.2,'DAT',N'Đạt chuẩn'),
(8,'2026-06-25 08:30:00',7.0,45.0,137.0,87.0,8.5,'CANH_BAO',N'Tiệm cận ngưỡng'),
(8,'2026-09-27 08:30:00',7.3,24.0,74.0,43.0,3.0,'DAT',N'Đạt chuẩn tốt'),
(8,'2026-12-24 08:30:00',7.1,39.0,118.0,73.0,6.6,'DAT',N'Đạt chuẩn'),

-- ===== ĐIỂM XẢ ID = 9 (May Mặc Linh Trung) =====
(9,'2020-03-30 09:00:00',7.5,32.0,97.0,59.0,5.0,'DAT',N'Đạt chuẩn'),
(9,'2020-06-30 09:00:00',7.2,45.0,137.0,87.0,8.5,'CANH_BAO',N'Tiệm cận nhiều ngưỡng'),
(9,'2020-09-30 09:00:00',6.9,28.0,85.0,52.0,4.2,'DAT',N'Đạt chuẩn'),
(9,'2020-12-28 09:00:00',7.3,55.0,166.0,110.0,12.0,'VI_PHAM',N'Vi phạm'),
(9,'2021-03-30 09:00:00',7.0,36.0,108.0,68.0,6.0,'DAT',N'Đạt chuẩn'),
(9,'2021-06-30 09:00:00',6.8,43.0,130.0,82.0,7.8,'CANH_BAO',N'BOD5 và COD tiệm cận'),
(9,'2021-09-30 09:00:00',7.4,25.0,76.0,45.0,3.2,'DAT',N'Đạt chuẩn rất tốt'),
(9,'2021-12-30 09:00:00',7.1,51.0,155.0,104.0,10.8,'VI_PHAM',N'Vi phạm COD, TSS, NH4'),
(9,'2022-03-31 09:00:00',7.3,38.0,115.0,72.0,6.5,'DAT',N'Đạt chuẩn'),
(9,'2022-06-30 09:00:00',7.0,46.0,140.0,89.0,9.0,'CANH_BAO',N'BOD5 và COD cảnh báo'),
(9,'2022-09-30 09:00:00',7.5,20.0,62.0,37.0,2.2,'DAT',N'Đạt chuẩn rất tốt'),
(9,'2022-12-30 09:00:00',7.2,34.0,103.0,64.0,5.5,'DAT',N'Đạt chuẩn'),
(9,'2023-03-31 09:00:00',6.8,47.0,143.0,91.0,9.2,'CANH_BAO',N'Nhiều chỉ số tiệm cận'),
(9,'2023-06-30 09:00:00',7.4,27.0,82.0,49.0,3.8,'DAT',N'Đạt chuẩn tốt'),
(9,'2023-09-30 09:00:00',7.1,56.0,168.0,112.0,12.5,'VI_PHAM',N'Vi phạm'),
(9,'2023-12-30 09:00:00',7.3,31.0,94.0,57.0,5.0,'DAT',N'Đạt chuẩn'),
(9,'2024-03-31 09:00:00',7.0,40.0,122.0,76.0,7.0,'DAT',N'Đạt chuẩn'),
(9,'2024-06-30 09:00:00',6.9,47.0,142.0,90.0,9.0,'CANH_BAO',N'Tiệm cận ngưỡng'),
(9,'2024-09-30 09:00:00',7.4,22.0,68.0,41.0,2.8,'DAT',N'Đạt chuẩn rất tốt'),
(9,'2024-12-30 09:00:00',7.1,53.0,160.0,107.0,11.5,'VI_PHAM',N'Vi phạm'),
(9,'2025-03-31 09:00:00',7.3,36.0,108.0,68.0,6.0,'DAT',N'Đạt chuẩn'),
(9,'2025-06-30 09:00:00',7.0,45.0,137.0,87.0,8.5,'CANH_BAO',N'BOD5 và COD cảnh báo'),
(9,'2025-09-30 09:00:00',7.5,23.0,72.0,43.0,2.8,'DAT',N'Đạt chuẩn rất tốt'),
(9,'2025-12-30 09:00:00',7.2,52.0,158.0,105.0,11.0,'VI_PHAM',N'Vi phạm'),
(9,'2026-03-31 09:00:00',7.4,37.0,112.0,70.0,6.2,'DAT',N'Đạt chuẩn'),
(9,'2026-06-30 09:00:00',6.9,46.0,140.0,88.0,8.8,'CANH_BAO',N'Tiệm cận nhiều ngưỡng'),
(9,'2026-09-30 09:00:00',7.3,24.0,74.0,44.0,3.0,'DAT',N'Đạt chuẩn tốt'),
(9,'2026-12-30 09:00:00',7.0,38.0,115.0,72.0,6.5,'DAT',N'Đạt chuẩn'),

-- ===== ĐIỂM XẢ ID = 10 (Hải Sản Quận 8) =====
(10,'2020-03-25 14:00:00',7.1,46.0,140.0,88.0,9.0,'CANH_BAO',N'BOD5, COD cảnh báo'),
(10,'2020-06-29 14:00:00',6.8,55.0,166.0,110.0,12.0,'VI_PHAM',N'Vi phạm'),
(10,'2020-09-25 14:00:00',7.3,32.0,97.0,59.0,5.0,'DAT',N'Đạt chuẩn'),
(10,'2020-12-22 14:00:00',7.0,28.0,85.0,52.0,4.2,'DAT',N'Đạt chuẩn'),
(10,'2021-03-29 14:00:00',6.9,47.0,142.0,90.0,9.2,'CANH_BAO',N'Tiệm cận ngưỡng'),
(10,'2021-06-25 14:00:00',7.4,25.0,76.0,45.0,3.2,'DAT',N'Đạt chuẩn tốt'),
(10,'2021-09-28 14:00:00',7.1,36.0,108.0,68.0,6.0,'DAT',N'Đạt chuẩn'),
(10,'2021-12-24 14:00:00',6.7,58.0,174.0,116.0,12.8,'VI_PHAM',N'Vi phạm nghiêm trọng'),
(10,'2022-03-28 14:00:00',7.3,40.0,122.0,76.0,7.0,'DAT',N'Đạt chuẩn'),
(10,'2022-06-26 14:00:00',7.0,48.0,145.0,92.0,9.5,'CANH_BAO',N'Tiệm cận nhiều ngưỡng'),
(10,'2022-09-26 14:00:00',7.5,22.0,68.0,41.0,2.8,'DAT',N'Đạt chuẩn rất tốt'),
(10,'2022-12-24 14:00:00',7.2,35.0,106.0,65.0,5.8,'DAT',N'Đạt chuẩn'),
(10,'2023-03-27 14:00:00',6.8,46.0,140.0,89.0,9.0,'CANH_BAO',N'BOD5 và COD tiệm cận'),
(10,'2023-06-25 14:00:00',7.4,29.0,88.0,53.0,4.5,'DAT',N'Đạt chuẩn'),
(10,'2023-09-27 14:00:00',6.6,55.0,165.0,110.0,12.0,'VI_PHAM',N'Vi phạm'),
(10,'2023-12-25 14:00:00',7.2,33.0,100.0,62.0,5.2,'DAT',N'Đạt chuẩn'),
(10,'2024-03-28 14:00:00',7.0,41.0,125.0,78.0,7.2,'DAT',N'Đạt chuẩn'),
(10,'2024-06-26 14:00:00',6.9,48.0,145.0,92.0,9.2,'CANH_BAO',N'Tiệm cận ngưỡng'),
(10,'2024-09-28 14:00:00',7.4,24.0,74.0,44.0,3.0,'DAT',N'Đạt chuẩn rất tốt'),
(10,'2024-12-27 14:00:00',7.1,52.0,158.0,105.0,11.0,'VI_PHAM',N'Vi phạm'),
(10,'2025-03-28 14:00:00',7.3,37.0,112.0,70.0,6.2,'DAT',N'Đạt chuẩn'),
(10,'2025-06-26 14:00:00',7.0,46.0,140.0,88.0,8.8,'CANH_BAO',N'BOD5 và COD cảnh báo'),
(10,'2025-09-29 14:00:00',7.5,20.0,62.0,37.0,2.2,'DAT',N'Đạt chuẩn rất tốt'),
(10,'2025-12-28 14:00:00',6.8,54.0,163.0,109.0,11.5,'VI_PHAM',N'Vi phạm'),
(10,'2026-03-29 14:00:00',7.3,35.0,106.0,66.0,5.8,'DAT',N'Đạt chuẩn'),
(10,'2026-06-27 14:00:00',7.0,46.0,140.0,89.0,8.9,'CANH_BAO',N'Tiệm cận ngưỡng'),
(10,'2026-09-28 14:00:00',7.4,25.0,76.0,45.0,3.5,'DAT',N'Đạt chuẩn tốt'),
(10,'2026-12-26 14:00:00',7.1,40.0,122.0,76.0,6.8,'DAT',N'Đạt chuẩn')
ON CONFLICT DO NOTHING;


-- ============================================================
-- 3. PHẢN ÁNH CỘNG ĐỒNG (10 bản ghi)
-- ============================================================

INSERT INTO phan_anh_cong_dong
  (ten_nguoi_gui, so_dien_thoai, dia_chi, noi_dung, loai_phan_anh, muc_do_uu_tien,
   hinh_anh, trang_thai, thoi_gian, geom)
VALUES
  -- 1. Kênh Tham Lương
  (N'Nguyễn Văn An',    '0901234501',
   N'123 Tham Lương, Phường 14, Quận 12',
   N'Nước kênh Tham Lương đoạn qua KCN Tân Bình đen kịt, bốc mùi hôi thối nặng. Có bọt trắng nổi nhiều trên mặt nước. Nghi ngờ cơ sở công nghiệp xả thải trái phép ban đêm.',
   'xa_thai_trai_phep', 'khan_cap', ARRAY['https://example.com/img/tham_luong_1.jpg'],
   'tiep_nhan', '2026-10-05 07:30:00',
   ST_SetSRID(ST_MakePoint(106.6250, 10.8140), 4326)),

  -- 2. Kênh Đôi
  (N'Trần Thị Bích',    '0912345602',
   N'45 Phạm Thế Hiển, Phường 7, Quận 8',
   N'Kênh Đôi đoạn gần chợ Rạch Ông có màu xám đục bất thường từ 3 ngày nay. Mùi hóa chất rất khó chịu. Nhiều cá chết nổi trên mặt kênh vào buổi sáng sớm.',
   'ca_chet_hang_loat', 'khan_cap', ARRAY['https://example.com/img/kenh_doi_1.jpg','https://example.com/img/kenh_doi_2.jpg'],
   'xu_ly', '2026-10-08 06:45:00',
   ST_SetSRID(ST_MakePoint(106.6680, 10.7420), 4326)),

  -- 3. Sông Sài Gòn
  (N'Lê Minh Tuấn',     '0923456703',
   N'Bến Bạch Đằng, Phường Bến Nghé, Quận 1',
   N'Phát hiện đường ống xả thải không phép ra sông Sài Gòn đoạn gần cảng Bạch Đằng. Nước xung quanh có màu vàng đục và mùi dầu máy. Thời điểm phát hiện 22h tối hôm qua.',
   'xa_thai_trai_phep', 'cao', ARRAY['https://example.com/img/song_sg_1.jpg'],
   'xu_ly', '2026-10-10 08:00:00',
   ST_SetSRID(ST_MakePoint(106.7120, 10.7890), 4326)),

  -- 4. Kênh Bến Nghé
  (N'Phạm Thị Lan',     '0934567804',
   N'68 Võ Văn Kiệt, Phường Cô Giang, Quận 1',
   N'Kênh Bến Nghé có mùi hôi từ chất thải hữu cơ, đặc biệt vào buổi trưa nắng. Nước màu xanh rêu không tự nhiên. Dân cư xung quanh phản ánh tình trạng kéo dài hơn 1 tuần.',
   'o_nhiem_mui', 'trung_binh', ARRAY['https://example.com/img/ben_nghe_1.jpg'],
   'dong', '2026-09-25 14:00:00',
   ST_SetSRID(ST_MakePoint(106.6980, 10.7700), 4326)),

  -- 5. Kênh Nhiêu Lộc
  (N'Hoàng Văn Đức',    '0945678905',
   N'34 Trường Sa, Phường 2, Quận Phú Nhuận',
   N'Kênh Nhiêu Lộc-Thị Nghè đoạn qua Phú Nhuận xuất hiện váng dầu loang rộng khoảng 50m. Màu dầu cầu vồng rất đặc trưng. Cá nhỏ chết trắng bờ kênh phía Nam.',
   'ca_chet_hang_loat', 'cao', ARRAY['https://example.com/img/nhieu_loc_1.jpg','https://example.com/img/nhieu_loc_2.jpg'],
   'tiep_nhan', '2026-10-12 09:15:00',
   ST_SetSRID(ST_MakePoint(106.6820, 10.7900), 4326)),

  -- 6. Rạch Bàu Trâu, Quận 12
  (N'Vũ Thị Mai',       '0956789006',
   N'89 Lê Thị Riêng, Phường Thới An, Quận 12',
   N'Rạch Bàu Trâu gần KCN Tân Thới Hiệp có nước đổi màu đen, bốc bọt như xà phòng. Nguồn nước này ảnh hưởng đến sinh kế nuôi cá của 5 hộ dân gần đó.',
   'nuoc_doi_mau', 'cao', ARRAY['https://example.com/img/bau_trau_1.jpg'],
   'xu_ly', '2026-10-03 10:30:00',
   ST_SetSRID(ST_MakePoint(106.6410, 10.8630), 4326)),

  -- 7. Kênh An Hạ, Bình Chánh
  (N'Đặng Văn Hùng',    '0967890107',
   N'Xã Lê Minh Xuân, Huyện Bình Chánh',
   N'Kênh An Hạ đoạn gần KCN Vĩnh Lộc A bốc mùi thối nồng nặc. Thời điểm mùi mạnh nhất là từ 23h đến 2h sáng. Người dân nghi ngờ có xả thải trái phép về đêm.',
   'xa_thai_trai_phep', 'khan_cap', ARRAY['https://example.com/img/an_ha_1.jpg','https://example.com/img/an_ha_2.jpg'],
   'tiep_nhan', '2026-10-15 05:00:00',
   ST_SetSRID(ST_MakePoint(106.5760, 10.7320), 4326)),

  -- 8. Sông Nhà Bè
  (N'Lý Thị Hồng',      '0978901208',
   N'Ấp 3, Xã Nhơn Đức, Huyện Nhà Bè',
   N'Sông Nhà Bè đoạn gần KCN Hiệp Phước có nước màu nâu đỏ bất thường sau cơn mưa. Mùi hóa chất khét lẹt. Cua và nghêu nuôi của người dân bị chết hàng loạt.',
   'ca_chet_hang_loat', 'khan_cap', ARRAY['https://example.com/img/nha_be_1.jpg'],
   'xu_ly', '2026-10-18 11:00:00',
   ST_SetSRID(ST_MakePoint(106.7150, 10.6690), 4326)),

  -- 9. Kênh Tẻ, Quận 7
  (N'Phan Minh Khoa',   '0989012309',
   N'15 Đào Trí, Phường Phú Thuận, Quận 7',
   N'Kênh Tẻ đoạn qua Phú Thuận xuất hiện mùi hôi nồng nặc từ sáng sớm. Nước màu xám tối. Chim cò thường trú ở đây bỏ đi, dân sống ven kênh phản ánh khó thở.',
   'o_nhiem_mui', 'trung_binh', ARRAY['https://example.com/img/kenh_te_1.jpg'],
   'dong', '2026-09-18 08:00:00',
   ST_SetSRID(ST_MakePoint(106.7270, 10.7340), 4326)),

  -- 10. Kênh Thầy Cai, Hóc Môn
  (N'Trương Văn Tài',   '0990123410',
   N'Xã Thới Tam Thôn, Huyện Hóc Môn',
   N'Kênh Thầy Cai đoạn qua xã Thới Tam Thôn có nước đổi màu xanh lá lạ thường. Có nhiều bọt khí nổi lên từ đáy kênh. Cá lóc và cá trê nuôi trong ao gần đây bắt đầu nổi đầu khó thở.',
   'nuoc_doi_mau', 'cao', ARRAY['https://example.com/img/thay_cai_1.jpg'],
   'tiep_nhan', '2026-10-20 07:00:00',
   ST_SetSRID(ST_MakePoint(106.6180, 10.8720), 4326))
ON CONFLICT DO NOTHING;

-- ============================================================
-- VERIFY COUNTS
-- ============================================================
SELECT 'co_so_xa_thai' AS bang, COUNT(*) AS so_ban_ghi FROM co_so_xa_thai
UNION ALL
SELECT 'diem_xa_thai', COUNT(*) FROM diem_xa_thai
UNION ALL
SELECT 'quan_trac_moi_truong', COUNT(*) FROM quan_trac_moi_truong
UNION ALL
SELECT 'phan_anh_cong_dong', COUNT(*) FROM phan_anh_cong_dong;
