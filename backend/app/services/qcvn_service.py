"""
Dịch vụ đối chiếu QCVN theo đề cương đồ án (Phụ lục G).

Công thức: Cmax = C x Kq x Kf  (chỉ áp dụng QCVN 40:2011)
- Kq: hệ số theo lưu lượng nguồn tiếp nhận Q (m3/s)
- Kf: hệ số theo lưu lượng nguồn thải F (m3/ngay)
- QCVN 14:2008 (nuoc thai sinh hoat): KHONG dùng hệ số K (Kq = Kf = 1)

Phân loại trạng thái:
- DAT:       mọi thông số < 80% Cmax (pH trong khoảng cho phép)
- CANH_BAO:  có thông số từ 80% Cmax đến Cmax
- VI_PHAM:   có thông số > Cmax, hoặc pH ngoài khoảng cho phép
"""
from typing import Dict, Optional

# ============================================================================
# HỆ SỐ Kq theo lưu lượng nguồn tiếp nhận Q (m3/s) - QCVN 40:2011
# ============================================================================
def tinh_kq(q: float) -> float:
    """Kq: Q<=50 -> 0.9 | 50<Q<=200 -> 1.0 | 200<Q<=500 -> 1.1 | Q>500 -> 1.2"""
    if q <= 50:
        return 0.9
    if q <= 200:
        return 1.0
    if q <= 500:
        return 1.1
    return 1.2


# ============================================================================
# HỆ SỐ Kf theo lưu lượng nguồn thải F (m3/ngay) - QCVN 40:2011
# ============================================================================
def tinh_kf(f: float) -> float:
    """Kf: F<=50 -> 1.2 | 50<F<=500 -> 1.1 | 500<F<=5000 -> 1.0 | F>5000 -> 0.9"""
    if f <= 50:
        return 1.2
    if f <= 500:
        return 1.1
    if f <= 5000:
        return 1.0
    return 0.9


# ============================================================================
# NGƯỠNG C theo cột A / cột B
# Cột A: nguồn tiếp nhận dùng cho cấp nước sinh hoạt
# Cột B: không dùng cho cấp nước sinh hoạt
# ============================================================================
DON_VI = {
    'ph': '-', 'bod5': 'mg/L', 'cod': 'mg/L', 'tss': 'mg/L', 'nh4_plus': 'mg/L'
}

# QCVN 40:2011/BTNMT - nước thải công nghiệp (có hệ số Kq, Kf)
NGUONG_QCVN40 = {
    'ph':       {'A': (6.0, 9.0),   'B': (5.5, 9.0), 'la_khoang': True,  'ghi_chu': 'pH'},
    'bod5':     {'A': 30.0,         'B': 50.0,       'la_khoang': False, 'ghi_chu': 'BOD5 (20°C)'},
    'cod':      {'A': 75.0,         'B': 150.0,      'la_khoang': False, 'ghi_chu': 'COD'},
    'tss':      {'A': 50.0,         'B': 100.0,      'la_khoang': False, 'ghi_chu': 'Tổng chất rắn lơ lửng'},
    'nh4_plus': {'A': 5.0,          'B': 10.0,       'la_khoang': False, 'ghi_chu': 'Amoni (tính theo N)'},
}

# QCVN 14:2008/BTNMT - nước thải sinh hoạt (KHÔNG dùng hệ số K)
# Giá trị theo đề cương: BOD5 30/50; TSS 50/100; Amoni 5/10; pH 5-9
NGUONG_QCVN14 = {
    'ph':       {'A': (5.0, 9.0),   'B': (5.0, 9.0), 'la_khoang': True,  'ghi_chu': 'pH'},
    'bod5':     {'A': 30.0,         'B': 50.0,       'la_khoang': False, 'ghi_chu': 'BOD5'},
    'cod':      {'A': 75.0,         'B': 150.0,      'la_khoang': False, 'ghi_chu': 'COD'},
    'tss':      {'A': 50.0,         'B': 100.0,      'la_khoang': False, 'ghi_chu': 'Tổng chất rắn lơ lửng'},
    'nh4_plus': {'A': 5.0,          'B': 10.0,       'la_khoang': False, 'ghi_chu': 'Amoni (tính theo N)'},
}

NGUONG_CU = 0.8  # Ngưỡng cảnh báo = 80% Cmax


def _lay_nguong(chi_so: str, qcvn: str) -> Optional[dict]:
    bang = NGUONG_QCVN40 if '40' in qcvn else NGUONG_QCVN14
    return bang.get(chi_so)


def _gia_tri_c(nguong: dict, cot: str):
    return nguong.get(cot) or nguong.get('B')


def doi_chieu_qcvn(
    chi_so: str,
    gia_tri_do: float,
    luong_nguon_tiep_nhan: Optional[float] = None,
    luong_nguon_thai: Optional[float] = None,
    qcvn: str = 'QCVN_40:2011',
    cot_qcvn: str = 'B'
) -> Dict:
    """
    Đối chiếu một giá trị đo với QCVN.

    Args:
        chi_so: 'ph' | 'bod5' | 'cod' | 'tss' | 'nh4_plus'
        gia_tri_do: giá trị đo được
        luong_nguon_tiep_nhan: Q (m3/s) - bắt buộc cho QCVN40
        luong_nguon_thai: F (m3/ngay) - bắt buộc cho QCVN40
        qcvn: 'QCVN_40:2011' | 'QCVN_14:2008'
        cot_qcvn: 'A' | 'B'

    Returns:
        Dict kết quả: c_max, kq, kf, trang_thai, ...
    """
    cot = 'A' if cot_qcvn.upper() == 'A' else 'B'
    nguong = _lay_nguong(chi_so, qcvn)
    if not nguong:
        return {'error': f'Không có ngưỡng cho chỉ số {chi_so} theo {qcvn}'}

    co_he_so_k = '40' in qcvn  # QCVN40 dùng Kq/Kf, QCVN14 không
    kq = tinh_kq(luong_nguon_tiep_nhan) if (co_he_so_k and luong_nguon_tiep_nhan) else 1.0
    kf = tinh_kf(luong_nguon_thai) if (co_he_so_k and luong_nguon_thai) else 1.0

    ket_qua = {
        'chi_so': chi_so,
        'gia_tri_do': gia_tri_do,
        'kq': kq,
        'kf': kf,
        'don_vi': DON_VI.get(chi_so, ''),
        'ghi_chu': nguong.get('ghi_chu', ''),
        'qcvn': qcvn,
        'cot_qcvn': cot,
    }

    # ---- Chỉ số pH: giá trị C là KHOẢNG (min, max) — theo QCVN 40:2011 pH KHÔNG nhân Kq, Kf ----
    if nguong.get('la_khoang'):
        c_min, c_max_goc = _gia_tri_c(nguong, cot)
        cmax_min = float(c_min)
        cmax_max = float(c_max_goc)

        if gia_tri_do < cmax_min or gia_tri_do > cmax_max:
            trang_thai = 'VI_PHAM'
        elif gia_tri_do <= cmax_min + 0.3 or gia_tri_do >= cmax_max - 0.3:
            trang_thai = 'CANH_BAO'
        else:
            trang_thai = 'DAT'

        ket_qua.update({
            'c_max_min': cmax_min,
            'c_max_max': cmax_max,
            'trang_thai': trang_thai,
        })
        return ket_qua

    # ---- Các chỉ số một ngưỡng ----
    c_goc = _gia_tri_c(nguong, cot)
    c_max = c_goc * kq * kf

    if gia_tri_do > c_max:
        trang_thai = 'VI_PHAM'
    elif gia_tri_do > c_max * NGUONG_CU:
        trang_thai = 'CANH_BAO'
    else:
        trang_thai = 'DAT'

    ket_qua.update({'c_max': c_max, 'trang_thai': trang_thai})
    return ket_qua


def doi_chieu_tat_ca_chi_so(
    ket_qua_do: Dict[str, float],
    luong_nguon_tiep_nhan: Optional[float] = None,
    luong_nguon_thai: Optional[float] = None,
    qcvn: str = 'QCVN_40:2011',
    cot_qcvn: str = 'B'
) -> Dict[str, Dict]:
    """
    Đối chiếu toàn bộ chỉ số trong một mẫu quan trắc.
    Trả về {chi_so: ket_qua} và 'trang_thai_tong' tổng hợp.
    """
    chi_tiet = {}
    trang_thai_tong = 'DAT'
    thu_tu = {'DAT': 0, 'CANH_BAO': 1, 'VI_PHAM': 2}

    for chi_so, gia_tri in ket_qua_do.items():
        if gia_tri is None:
            continue
        kq = doi_chieu_qcvn(chi_so, gia_tri, luong_nguon_tiep_nhan,
                            luong_nguon_thai, qcvn, cot_qcvn)
        chi_tiet[chi_so] = kq
        if 'error' not in kq:
            tt = kq['trang_thai']
            if thu_tu.get(tt, 0) > thu_tu.get(trang_thai_tong, 0):
                trang_thai_tong = tt

    chi_tiet['trang_thai_tong'] = trang_thai_tong
    return chi_tiet
