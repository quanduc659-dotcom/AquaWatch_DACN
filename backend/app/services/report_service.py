"""
Dich vu xuat bao cao: Excel (pandas/openpyxl) va PDF bien ban kiem tra
(ReportLab) kem QR Code xac thuc va anh chup ban do tinh (snapshot).
Ho tro font Unicode / tieng Viet day du voi DejaVu Sans TTF.
"""
import io
import os
from datetime import datetime
from typing import Dict, List

import pandas as pd
import qrcode
from PIL import Image, ImageDraw, ImageFont
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib.utils import ImageReader
from reportlab.platypus import (
    SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, Image as RLImage
)
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.models.models import QuanTracMoiTruong, DiemXaThai

# ============================================================================
# DANG KY FONT UNICODE HO TRO TIENG VIET (DejaVu Sans)
# ============================================================================
_FONT_REGISTERED = False

# Thu muc chua font DejaVu
_BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
_FONT_DIR = os.path.join(_BASE_DIR, 'fonts')


def _register_vietnamese_fonts():
    """Dang ky font DejaVuSans TTF ho tro Unicode / tieng Viet voi ReportLab."""
    global _FONT_REGISTERED
    if _FONT_REGISTERED:
        return

    font_candidates = [
        ('DejaVuSans',         os.path.join(_FONT_DIR, 'DejaVuSans.ttf')),
        ('DejaVuSans-Bold',    os.path.join(_FONT_DIR, 'DejaVuSans-Bold.ttf')),
        ('DejaVuSans-Oblique', os.path.join(_FONT_DIR, 'DejaVuSans-Oblique.ttf')),
    ]
    for font_name, font_path in font_candidates:
        if os.path.exists(font_path):
            try:
                pdfmetrics.registerFont(TTFont(font_name, font_path))
                print(f"[Font] Registered: {font_name} from {font_path}")
            except Exception as e:
                print(f"Warning: Could not register font {font_name}: {e}")
        else:
            print(f"Warning: Font file not found: {font_path}")
    _FONT_REGISTERED = True


# Tu dong dang ky ngay khi nap module
_register_vietnamese_fonts()

REPORT_DIR = 'reports'
MAP_SNAPSHOT_DIR = os.path.join(REPORT_DIR, 'snapshots')


# ============================================================================
# HELPERS
# ============================================================================
def _lay_toa_do_diem(db: Session, diem_id: int):
    """Lay (lon, lat) tu geom Point EPSG:4326"""
    row = db.execute(
        text("SELECT ST_X(geom), ST_Y(geom) FROM diem_xa_thai WHERE id = :id"),
        {"id": diem_id}
    ).first()
    if row and row[0] is not None:
        return float(row[0]), float(row[1])
    return None, None


def _tao_map_snapshot(lon: float, lat: float, ten_diem: str,
                      ban_kinh_m: float = 500) -> str:
    """
    Tao anh chup ban do tinh voi font Unicode tieng Viet:
    nen xanh nhat, duong song, diem xa do, vong dem xanh.
    """
    os.makedirs(MAP_SNAPSHOT_DIR, exist_ok=True)
    W, H = 640, 400
    img = Image.new('RGB', (W, H), '#f0f9ff')
    draw = ImageDraw.Draw(img)

    # Load font DejaVuSans Unicode cho PIL (ho tro tieng Viet)
    _deja = os.path.join(_FONT_DIR, 'DejaVuSans.ttf')
    _deja_bold = os.path.join(_FONT_DIR, 'DejaVuSans-Bold.ttf')
    font_normal = None
    font_bold = None
    font_small = None
    if os.path.exists(_deja):
        try:
            font_normal = ImageFont.truetype(_deja, 13)
            font_small = ImageFont.truetype(_deja, 11)
        except Exception:
            pass
    if os.path.exists(_deja_bold):
        try:
            font_bold = ImageFont.truetype(_deja_bold, 13)
        except Exception:
            pass

    # Luoi toa do GIS tham chieu
    for x in range(0, W, 80):
        draw.line([(x, 0), (x, H)], fill='#e0f2fe', width=1)
    for y in range(0, H, 80):
        draw.line([(0, y), (W, y)], fill='#e0f2fe', width=1)

    # Duong song / kenh rach cach dieu (xanh duong dai duong)
    draw.line([(0, int(H * 0.72)), (int(W * 0.25), int(H * 0.65)),
               (int(W * 0.55), int(H * 0.70)), (int(W * 0.8), int(H * 0.58)),
               (W, int(H * 0.52))], fill='#0284c7', width=8)

    cx, cy = W // 2, H // 2
    r = max(25, min(W, H) // 7)

    # Vong tron vung dem uoc tinh (xanh sinh thai)
    draw.ellipse([cx - r, cy - r, cx + r, cy + r],
                 outline='#16a34a', width=3)
    text_buffer = f"Vung dem ~{ban_kinh_m}m"
    draw.text((cx + r + 8, cy - 8), text_buffer, fill='#16a34a', font=font_small)

    # Diem xa thai (do vi pham/giam sat)
    draw.ellipse([cx - 9, cy - 9, cx + 9, cy + 9], fill='#dc2626', outline='white', width=2)
    ten_hien_thi = ten_diem[:35] if ten_diem else "Diem xa thai"
    draw.text((cx + 14, cy - 8), ten_hien_thi, fill='#0f172a', font=font_bold or font_normal)

    # Toa do va Watermark
    draw.text((14, 12), f"Toa do WGS84: {lat:.6f}, {lon:.6f}", fill='#334155', font=font_small)
    draw.text((14, H - 22), "Ban do kiem tra - AquaWatch HCMC Web GIS 2020-2026", fill='#64748b', font=font_small)

    path = os.path.join(MAP_SNAPSHOT_DIR, f'snapshot_{int(datetime.now().timestamp())}.png')
    img.save(path)
    return path


def _tao_qr_image(data: str) -> str:
    """Tao anh QR code PNG, tra ve duong dan file"""
    os.makedirs(REPORT_DIR, exist_ok=True)
    qr = qrcode.QRCode(version=1, box_size=8, border=2)
    qr.add_data(data)
    qr.make(fit=True)
    img = qr.make_image(fill_color='black', back_color='white')
    path = os.path.join(REPORT_DIR, f'qr_{uuid_hex()}.png')
    img.save(path)
    return path


def uuid_hex() -> str:
    import uuid
    return uuid.uuid4().hex[:12]


# ============================================================================
# EXCEL REPORT
# ============================================================================
def tao_bao_cao_excel(
    db: Session,
    diem_xa_thai_id: int = None,
    tu_ngay: str = None,
    den_ngay: str = None
) -> str:
    """Tao bao cao Excel ve quan trac moi truong"""
    query = db.query(QuanTracMoiTruong).join(DiemXaThai)

    if diem_xa_thai_id:
        query = query.filter(QuanTracMoiTruong.diem_xa_id == diem_xa_thai_id)
    if tu_ngay:
        query = query.filter(QuanTracMoiTruong.thoi_gian_do >= tu_ngay)
    if den_ngay:
        query = query.filter(QuanTracMoiTruong.thoi_gian_do <= f'{den_ngay} 23:59:59')

    results = query.order_by(QuanTracMoiTruong.thoi_gian_do.desc()).all()

    data = []
    for r in results:
        data.append({
            'Thoi gian do': r.thoi_gian_do,
            'Diem xa thai': r.diem_xa_thai.ten_diem_xa if r.diem_xa_thai else '',
            'Co so': r.diem_xa_thai.co_so.ten_co_so if r.diem_xa_thai and r.diem_xa_thai.co_so else '',
            'pH': r.ph,
            'BOD5 (mg/L)': r.bod5,
            'COD (mg/L)': r.cod,
            'TSS (mg/L)': r.tss,
            'Amoni NH4+ (mg/L)': r.nh4_plus,
            'Trang thai QCVN': r.trang_thai_qcvn,
            'Ghi chu': r.ghi_chu
        })

    df = pd.DataFrame(data)

    os.makedirs(REPORT_DIR, exist_ok=True)
    filename = f"bao_cao_quan_trac_{datetime.now().strftime('%Y%m%d_%H%M%S')}.xlsx"
    filepath = os.path.join(REPORT_DIR, filename)

    with pd.ExcelWriter(filepath, engine='openpyxl') as writer:
        df.to_excel(writer, sheet_name='Quan trac moi truong', index=False)

        if not df.empty:
            stats = df.groupby('Trang thai QCVN').size().reset_index(name='So mau')
            stats.to_excel(writer, sheet_name='Thong ke trang thai', index=False)

    return filepath


# ============================================================================
# PDF BIEN BAN KIEM TRA (QR Code + Map Snapshot)
# ============================================================================
def tao_bien_ban_kiem_tra_pdf(
    db: Session,
    diem_xa_thai_id: int,
    tu_ngay: str,
    den_ngay: str
) -> str:
    """Tao bien ban kiem tra PDF kem QR Code xac thuc + anh chup ban do"""
    diem = db.query(DiemXaThai).filter(DiemXaThai.id == diem_xa_thai_id).first()
    if not diem:
        raise ValueError("Diem xa thai khong ton tai")

    quan_trac = db.query(QuanTracMoiTruong).filter(
        QuanTracMoiTruong.diem_xa_id == diem_xa_thai_id,
        QuanTracMoiTruong.thoi_gian_do >= tu_ngay,
        QuanTracMoiTruong.thoi_gian_do <= f'{den_ngay} 23:59:59'
    ).order_by(QuanTracMoiTruong.thoi_gian_do).all()

    lon, lat = _lay_toa_do_diem(db, diem_xa_thai_id)
    ma_bien_ban = f"BB-{datetime.now().strftime('%Y%m%d%H%M%S')}"

    os.makedirs(REPORT_DIR, exist_ok=True)
    filename = f"bien_ban_kiem_tra_{ma_bien_ban}.pdf"
    filepath = os.path.join(REPORT_DIR, filename)

    # ---- QR Code xac thuc ----
    qr_data = (f"Ma bien ban: {ma_bien_ban}\n"
               f"Diem xa: {diem.ten_diem_xa}\n"
               f"Ngay lap: {datetime.now().strftime('%d/%m/%Y')}\n"
               f"AquaWatch HCMC - Truong DH Tai nguyen va Moi truong TP.HCM")
    qr_path = _tao_qr_image(qr_data)

    # ---- Map snapshot ----
    snapshot_path = None
    if lon is not None:
        snapshot_path = _tao_map_snapshot(lon, lat, diem.ten_diem_xa or '')

    # ---- Build PDF ----
    _register_vietnamese_fonts()
    doc = SimpleDocTemplate(
        filepath,
        pagesize=A4,
        leftMargin=0.6 * inch,
        rightMargin=0.6 * inch,
        topMargin=0.6 * inch,
        bottomMargin=0.6 * inch
    )
    styles = getSampleStyleSheet()
    # Override font toan bo built-in styles de ho tro tieng Viet
    for s in styles.byName.values():
        s.fontName = 'DejaVuSans'

    normal_style = ParagraphStyle(
        'VNNormal',
        parent=styles['Normal'],
        fontName='DejaVuSans',
        fontSize=10,
        leading=14,
        textColor=colors.HexColor('#1f2937')
    )

    title_style = ParagraphStyle(
        'VNTitle',
        parent=styles['Heading1'],
        fontSize=17,
        leading=22,
        fontName='DejaVuSans-Bold',
        textColor=colors.HexColor('#0284c7'),
        spaceAfter=6,
        alignment=1
    )

    sub_title_style = ParagraphStyle(
        'VNSubtitle',
        parent=styles['Normal'],
        fontSize=10,
        leading=14,
        fontName='DejaVuSans',
        textColor=colors.HexColor('#475569'),
        alignment=1,
        spaceAfter=15
    )

    h2_style = ParagraphStyle(
        'VNH2',
        parent=styles['Heading2'],
        fontSize=12,
        leading=16,
        fontName='DejaVuSans-Bold',
        textColor=colors.HexColor('#0f172a'),
        spaceBefore=10,
        spaceAfter=8
    )

    story = []
    story.append(Paragraph("BIÊN BẢN KIỂM TRA MÔI TRƯỜNG", title_style))
    story.append(Paragraph(
        "Hệ thống Web GIS Quản lý Điểm Xả Thải – Sở Tài nguyên & Môi trường TP.HCM",
        sub_title_style
    ))

    co_so_ten = diem.co_so.ten_co_so if diem.co_so else 'N/A'
    dia_chi = diem.co_so.dia_chi if diem.co_so else 'N/A'

    info_data = [
        ['Mã biên bản:', ma_bien_ban],
        ['Ngày lập:', datetime.now().strftime('%d/%m/%Y')],
        ['Cơ sở xả thải:', co_so_ten],
        ['Tên điểm xả:', diem.ten_diem_xa or 'N/A'],
        ['Địa chỉ:', dia_chi],
        ['Tọa độ (WGS84):', f"{lat:.6f}, {lon:.6f}" if lon is not None else 'N/A'],
        ['Nguồn tiếp nhận:', diem.nguon_tiep_nhan or 'N/A'],
        ['Kỳ kiểm tra:', f"Từ {tu_ngay} đến {den_ngay}"],
        ['QCVN áp dụng:', diem.qcvn_ap_dung or 'QCVN 40:2011/BTNMT'],
    ]

    info_table = Table(info_data, colWidths=[1.8 * inch, 4.8 * inch])
    info_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#f8fafc')),
        ('TEXTCOLOR', (0, 0), (-1, -1), colors.HexColor('#0f172a')),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (0, -1), 'DejaVuSans-Bold'),
        ('FONTNAME', (1, 0), (1, -1), 'DejaVuSans'),
        ('FONTSIZE', (0, 0), (-1, -1), 9.5),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#cbd5e1')),
    ]))
    story.append(info_table)
    story.append(Spacer(1, 14))

    # ---- Bang ket qua quan trac ----
    if quan_trac:
        story.append(Paragraph("KẾT QUẢ QUAN TRẮC MÔI TRƯỜNG", h2_style))

        data = [['Thời gian đo', 'pH', 'BOD5', 'COD', 'TSS', 'NH4+', 'Trạng thái']]
        for qt in quan_trac:
            trang_thai = qt.trang_thai_qcvn or 'N/A'
            data.append([
                qt.thoi_gian_do.strftime('%d/%m/%Y %H:%M') if qt.thoi_gian_do else 'N/A',
                f"{qt.ph:.2f}" if qt.ph is not None else '-',
                f"{qt.bod5:.2f}" if qt.bod5 is not None else '-',
                f"{qt.cod:.2f}" if qt.cod is not None else '-',
                f"{qt.tss:.2f}" if qt.tss is not None else '-',
                f"{qt.nh4_plus:.2f}" if qt.nh4_plus is not None else '-',
                trang_thai,
            ])

        table = Table(data, colWidths=[1.4 * inch, 0.7 * inch, 0.8 * inch, 0.8 * inch,
                                       0.8 * inch, 0.8 * inch, 1.3 * inch])
        table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#0284c7')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'DejaVuSans-Bold'),
            ('FONTNAME', (0, 1), (-1, -1), 'DejaVuSans'),
            ('FONTSIZE', (0, 0), (-1, 0), 9),
            ('FONTSIZE', (0, 1), (-1, -1), 8.5),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
            ('TOPPADDING', (0, 0), (-1, -1), 5),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#cbd5e1')),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1),
             [colors.white, colors.HexColor('#f8fafc')]),
        ]))
        story.append(table)
        story.append(Spacer(1, 14))

    # ---- Map snapshot ----
    if snapshot_path and os.path.exists(snapshot_path):
        story.append(Paragraph("ẢNH CHỤP BẢN ĐỒ VỊ TRÍ ĐIỂM XẢ VÀ VÙNG ĐỆM", h2_style))
        img = RLImage(snapshot_path, width=6.0 * inch, height=6.0 * inch * 400 / 640)
        story.append(img)
        story.append(Spacer(1, 12))

    # ---- QR Code + chu ky ----
    qr_p = Paragraph(
        f"<b>QR CODE XÁC THỰC ĐIỆN TỬ</b><br/>"
        f"Quét mã QR để truy xuất chứng thực biên bản trên Web GIS.<br/>"
        f"Mã tra cứu: <b>{ma_bien_ban}</b>",
        normal_style
    )
    qr_table = Table(
        [[RLImage(qr_path, width=1.1 * inch, height=1.1 * inch), qr_p]],
        colWidths=[1.3 * inch, 5.3 * inch]
    )
    qr_table.setStyle(TableStyle([
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 0),
        ('TOPPADDING', (0, 0), (-1, -1), 0),
    ]))
    story.append(qr_table)
    story.append(Spacer(1, 24))

    sig_data = [
        ['NGƯỜI LẬP BIÊN BẢN', '', 'ĐẠI DIỆN ĐƠN VỊ KIỂM TRA'],
        ['(Ký, ghi rõ họ tên)', '', '(Ký, đóng dấu, ghi rõ họ tên)'],
        ['', '', ''], ['', '', ''],
    ]
    sig_table = Table(sig_data, colWidths=[2.6 * inch, 1.4 * inch, 2.6 * inch])
    sig_table.setStyle(TableStyle([
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'DejaVuSans-Bold'),
        ('FONTNAME', (0, 1), (-1, -1), 'DejaVuSans'),
        ('FONTSIZE', (0, 0), (-1, -1), 9.5),
        ('TEXTCOLOR', (0, 0), (-1, -1), colors.HexColor('#0f172a')),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 3),
        ('TOPPADDING', (0, 0), (-1, -1), 3),
    ]))
    story.append(sig_table)

    doc.build(story)
    return filepath


# ============================================================================
# THONG KE TONG QUAN (cho Admin Dashboard)
# ============================================================================
def tao_bao_cao_thong_ke(db: Session, nam: int = None) -> Dict:
    """Thong ke tong quan: so mau, ty le trang thai, trung binh chi so,
    xu huong theo nam, top diem xa vi pham."""
    query = db.query(QuanTracMoiTruong)
    if nam:
        query = query.filter(QuanTracMoiTruong.thoi_gian_do >= f'{nam}-01-01')
        query = query.filter(QuanTracMoiTruong.thoi_gian_do <= f'{nam}-12-31 23:59:59')

    results = query.all()

    thong_ke_trang_thai = {'DAT': 0, 'CANH_BAO': 0, 'VI_PHAM': 0}
    for r in results:
        if r.trang_thai_qcvn in thong_ke_trang_thai:
            thong_ke_trang_thai[r.trang_thai_qcvn] += 1

    thong_ke_chi_so = {cs: {'sum': 0.0, 'count': 0, 'min': None, 'max': None} for cs in
                       ['ph', 'bod5', 'cod', 'tss', 'nh4_plus']}
    for r in results:
        for cs in thong_ke_chi_so:
            v = getattr(r, cs)
            if v is not None:
                thong_ke_chi_so[cs]['sum'] += v
                thong_ke_chi_so[cs]['count'] += 1
                cur_min = thong_ke_chi_so[cs]['min']
                cur_max = thong_ke_chi_so[cs]['max']
                thong_ke_chi_so[cs]['min'] = v if cur_min is None else min(cur_min, v)
                thong_ke_chi_so[cs]['max'] = v if cur_max is None else max(cur_max, v)

    for key in thong_ke_chi_so:
        c = thong_ke_chi_so[key]['count']
        thong_ke_chi_so[key]['avg'] = round(thong_ke_chi_so[key]['sum'] / c, 3) if c else 0
        thong_ke_chi_so[key].pop('sum')
        thong_ke_chi_so[key].pop('count')

    # Xu huong theo nam (2020-2026)
    trend_rows = db.execute(text("""
        SELECT EXTRACT(YEAR FROM thoi_gian_do)::int AS nam,
               COUNT(*) AS tong,
               COUNT(*) FILTER (WHERE trang_thai_qcvn = 'VI_PHAM') AS vi_pham,
               COUNT(*) FILTER (WHERE trang_thai_qcvn = 'CANH_BAO') AS canh_bao,
               COUNT(*) FILTER (WHERE trang_thai_qcvn = 'DAT') AS dat
        FROM quan_trac_moi_truong
        GROUP BY 1 ORDER BY 1
    """)).fetchall()
    xu_huong = [{'nam': r[0], 'tong': r[1], 'vi_pham': r[2], 'canh_bao': r[3], 'dat': r[4]}
                for r in trend_rows]

    # Xu huong theo 12 thang khi chon 1 nam cu the
    xu_huong_thang = []
    if nam:
        month_rows = db.execute(text("""
            SELECT EXTRACT(MONTH FROM thoi_gian_do)::int AS thang,
                   COUNT(*) AS tong,
                   COUNT(*) FILTER (WHERE trang_thai_qcvn = 'VI_PHAM') AS vi_pham,
                   COUNT(*) FILTER (WHERE trang_thai_qcvn = 'CANH_BAO') AS canh_bao,
                   COUNT(*) FILTER (WHERE trang_thai_qcvn = 'DAT') AS dat
            FROM quan_trac_moi_truong
            WHERE EXTRACT(YEAR FROM thoi_gian_do)::int = :nam
            GROUP BY 1 ORDER BY 1
        """), {'nam': nam}).fetchall()
        xu_huong_thang = [{'thang': r[0], 'tong': r[1], 'vi_pham': r[2], 'canh_bao': r[3], 'dat': r[4]}
                          for r in month_rows]

    # Top 10 diem xa co nhieu mau VI_PHAM nhat (loc theo nam neu co)
    year_filter_sql = "AND EXTRACT(YEAR FROM q.thoi_gian_do)::int = :nam" if nam else ""
    top_params = {'nam': nam} if nam else {}
    top_rows = db.execute(text(f"""
        SELECT d.id, d.ten_diem_xa, cs.ten_co_so, COUNT(*) AS so_vi_pham
        FROM quan_trac_moi_truong q
        JOIN diem_xa_thai d ON q.diem_xa_id = d.id
        LEFT JOIN co_so_xa_thai cs ON d.ma_co_so = cs.id
        WHERE q.trang_thai_qcvn = 'VI_PHAM' {year_filter_sql}
        GROUP BY d.id, d.ten_diem_xa, cs.ten_co_so
        ORDER BY so_vi_pham DESC
        LIMIT 10
    """), top_params).fetchall()
    top_vi_pham = [{'diem_xa_id': r[0], 'ten_diem_xa': r[1],
                    'ten_co_so': r[2], 'so_vi_pham': r[3]} for r in top_rows]

    return {
        'tong_so_lan_quan_trac': len(results),
        'thong_ke_trang_thai': thong_ke_trang_thai,
        'thong_ke_chi_so': thong_ke_chi_so,
        'xu_huong_theo_nam': xu_huong,
        'xu_huong_theo_thang': xu_huong_thang,
        'top_diem_vi_pham': top_vi_pham,
        'nam': nam or 'Tat ca'
    }
