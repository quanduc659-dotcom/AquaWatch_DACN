# -*- coding: utf-8 -*-
"""
Script đối chiếu QCVN
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from app.services.qcvn_service import doi_chieu_qcvn


def check_qcvn(diem_xa_thai_id, chi_so, gia_tri_do, luong_tiep_nhan, luong_thai):
    """Đối chiếu QCVN"""
    try:
        print(f"Đang đối chiếu QCVN...")
        print(f"  Điểm xả thải: {diem_xa_thai_id}")
        print(f"  Chỉ số: {chi_so}")
        print(f"  Giá trị đo: {gia_tri_do}")
        print(f"  Lưu lượng tiếp nhận: {luong_tiep_nhan} m³/ngày")
        print(f"  Lưu lượng thải: {luong_thai} m³/ngày")
        
        # Gọi service
        ket_qua = doi_chieu_qcvn(
            chi_so=chi_so,
            gia_tri_do=gia_tri_do,
            luong_nguon_tiep_nhan=luong_tiep_nhan,
            luong_nguon_thai=luong_thai,
            qcvn='QCVN_40:2011'
        )
        
        print("\nKết quả đối chiếu:")
        print(f"  Chi số: {ket_qua['chi_so']}")
        print(f"  Giá trị đo: {ket_qua['gia_tri_do']}")
        if 'c_max_min' in ket_qua:
            print(f"  Cmax min: {ket_qua['c_max_min']:.2f}")
            print(f"  Cmax max: {ket_qua['c_max_max']:.2f}")
        else:
            print(f"  Cmax: {ket_qua['c_max']:.2f}")
        print(f"  Kq: {ket_qua['kq']}")
        print(f"  Kf: {ket_qua['kf']}")
        print(f"  Trạng thái: {ket_qua['trang_thai']}")
        print(f"  Đơn vị: {ket_qua['don_vi']}")
        print(f"  Ghi chú: {ket_qua['ghi_chu']}")
        
        return True
        
    except Exception as e:
        print(f"[X] Lỗi đối chiếu: {e}")
        return False


def main():
    """Main function"""
    if len(sys.argv) < 6:
        print("Cách sử dụng: python check_qcvn.py <diem_xa_thai_id> <chi_so> <gia_tri_do> <luong_tiep_nhan> <luong_thai>")
        print("Chỉ số: ph, bod5, cod, tss, nh4_plus")
        sys.exit(1)
    
    diem_xa_thai_id = int(sys.argv[1])
    chi_so = sys.argv[2]
    gia_tri_do = float(sys.argv[3])
    luong_tiep_nhan = float(sys.argv[4])
    luong_thai = float(sys.argv[5])
    
    print("=========================================")
    print("ĐỐI CHIẾU QCVN")
    print("=========================================")
    print(f"Điểm xả thải ID: {diem_xa_thai_id}")
    print(f"Chỉ số: {chi_so}")
    print(f"Giá trị đo: {gia_tri_do}")
    print("")
    
    if check_qcvn(diem_xa_thai_id, chi_so, gia_tri_do, luong_tiep_nhan, luong_thai):
        print("\n[OK] Đối chiếu hoàn tất!")
    else:
        print("\n[X] Đối chiếu thất bại!")
        sys.exit(1)


if __name__ == "__main__":
    main()
