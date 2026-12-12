# -*- coding: utf-8 -*-
"""
Script test kết nối database và API
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

import requests
import json


def test_database_connection():
    """Test kết nối database"""
    print("=" * 50)
    print("TEST KẾT NỐI DATABASE")
    print("=" * 50)
    
    try:
        from app.database import engine
        from sqlalchemy import text
        
        with engine.connect() as conn:
            result = conn.execute(text("SELECT version();"))
            version = result.fetchone()[0]
            print(f"✓ Kết nối database thành công")
            print(f"  PostgreSQL version: {version}")
        
        # Test PostGIS
        with engine.connect() as conn:
            result = conn.execute(text("SELECT PostGIS_Version();"))
            postgis_version = result.fetchone()[0]
            print(f"  PostGIS version: {postgis_version}")
        
        return True
    except Exception as e:
        print(f"✗ Lỗi kết nối database: {e}")
        return False


def test_api_connection():
    """Test kết nối API"""
    print("\n" + "=" * 50)
    print("TEST KẾT NỐI API")
    print("=" * 50)
    
    base_url = "http://localhost:8000"
    
    try:
        # Test health check
        response = requests.get(f"{base_url}/api/gis/health")
        if response.status_code == 200:
            print(f"✓ API health check thành công")
            print(f"  Status: {response.json()}")
        else:
            print(f"✗ API health check thất bại: {response.status_code}")
            return False
        
        # Test lấy danh sách quận/huyện
        response = requests.get(f"{base_url}/api/quan-huyen")
        if response.status_code == 200:
            data = response.json()
            print(f"✓ API lấy danh sách quận/huyện thành công")
            print(f"  Số lượng quận/huyện: {len(data)}")
        else:
            print(f"✗ API lấy danh sách quận/huyện thất bại: {response.status_code}")
            return False
        
        return True
    except Exception as e:
        print(f"✗ Lỗi kết nối API: {e}")
        print(f"  Hãy đảm bảo backend đang chạy tại {base_url}")
        return False


def test_qcvn_calculation():
    """Test tính toán QCVN"""
    print("\n" + "=" * 50)
    print("TEST TÍNH TOÁN QCVN")
    print("=" * 50)
    
    base_url = "http://localhost:8000"
    
    try:
        # Test đối chiếu QCVN
        payload = {
            "diem_xa_thai_id": 1,
            "chi_so": "cod",
            "gia_tri_do": 200.0,
            "luong_nguon_tiep_nhan": 1000.0,
            "luong_nguon_thai": 500.0
        }
        
        response = requests.post(
            f"{base_url}/api/gis/qcvn/doi-chieu",
            json=payload
        )
        
        if response.status_code == 200:
            result = response.json()
            print(f"✓ Đối chiếu QCVN thành công")
            print(f"  Chi số: {result['chi_so']}")
            print(f"  Giá trị đo: {result['gia_tri_do']}")
            print(f"  Cmax: {result.get('c_max')}")
            print(f"  Kq: {result['kq']}")
            print(f"  Kf: {result['kf']}")
            print(f"  Trạng thái: {result['trang_thai']}")
            return True
        else:
            print(f"✗ Đối chiếu QCVN thất bại: {response.status_code}")
            print(f"  Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"✗ Lỗi test QCVN: {e}")
        return False


def test_buffer_analysis():
    """Test phân tích vùng đệm"""
    print("\n" + "=" * 50)
    print("TEST PHÂN TÍCH VÙNG ĐỆM")
    print("=" * 50)
    
    base_url = "http://localhost:8000"
    
    try:
        # Test phân tích vùng đệm
        payload = {
            "diem_xa_thai_id": 1,
            "ban_kinh_m": 1000.0
        }
        
        response = requests.post(
            f"{base_url}/api/gis/vung-dem/phan-tich",
            json=payload
        )
        
        if response.status_code == 200:
            result = response.json()
            print(f"✓ Phân tích vùng đệm thành công")
            print(f"  Bán kính: {result['ban_kinh_m']} m")
            print(f"  Số đối tượng nhạy cảm: {len(result['danh_sach_nhay_cam'])}")
            
            for obj in result['danh_sach_nhay_cam']:
                print(f"    - {obj['loai_doi_tuong']}: {obj['ten_doi_tuong']} (cách {obj['khoang_cach_m']:.2f} m)")
            
            return True
        else:
            print(f"✗ Phân tích vùng đệm thất bại: {response.status_code}")
            print(f"  Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"✗ Lỗi test vùng đệm: {e}")
        return False


def main():
    """Chạy tất cả tests"""
    print("\n" + "=" * 50)
    print("HỆ THỐNG WEB GIS - TEST SCRIPT")
    print("=" * 50)
    
    results = []
    
    # Test database
    results.append(("Database Connection", test_database_connection()))
    
    # Test API
    results.append(("API Connection", test_api_connection()))
    
    # Test QCVN
    results.append(("QCVN Calculation", test_qcvn_calculation()))
    
    # Test Buffer
    results.append(("Buffer Analysis", test_buffer_analysis()))
    
    # Hiển thị kết quả
    print("\n" + "=" * 50)
    print("KẾT QUẢ TEST")
    print("=" * 50)
    
    for name, result in results:
        status = "✓ PASS" if result else "✗ FAIL"
        print(f"{status} - {name}")
    
    # Tổng kết
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    print(f"\nTổng kết: {passed}/{total} tests passed")
    
    if passed == total:
        print("\n🎉 Tất cả tests đều pass!")
        print("Hệ thống sẵn sàng sử dụng.")
    else:
        print("\n⚠️  Một số tests thất bại.")
        print("Vui lòng kiểm tra lại cấu hình.")


if __name__ == "__main__":
    main()
