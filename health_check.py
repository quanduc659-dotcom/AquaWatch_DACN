# -*- coding: utf-8 -*-
"""
Script kiểm tra sức khỏe hệ thống
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

import requests
import time
from app.database import engine
from sqlalchemy import text


def check_database():
    """Kiểm tra database"""
    print("Kiểm tra Database...")
    try:
        start_time = time.time()
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        response_time = (time.time() - start_time) * 1000
        print(f"  [OK] Database kết nối thành công ({response_time:.2f}ms)")
        return True
    except Exception as e:
        print(f"  [X] Database lỗi: {e}")
        return False


def check_postgis():
    """Kiểm tra PostGIS"""
    print("Kiểm tra PostGIS...")
    try:
        with engine.connect() as conn:
            result = conn.execute(text("SELECT PostGIS_Version();"))
            version = result.fetchone()[0]
        print(f"  [OK] PostGIS version: {version}")
        return True
    except Exception as e:
        print(f"  [X] PostGIS lỗi: {e}")
        return False


def check_api():
    """Kiểm tra API"""
    print("Kiểm tra API...")
    base_url = "http://localhost:8000"
    
    try:
        start_time = time.time()
        response = requests.get(f"{base_url}/api/gis/health", timeout=5)
        response_time = (time.time() - start_time) * 1000
        
        if response.status_code == 200:
            data = response.json()
            print(f"  [OK] API khỏe mạnh ({response_time:.2f}ms)")
            print(f"       Status: {data.get('status')}")
            print(f"       Version: {data.get('version')}")
            return True
        else:
            print(f"  [X] API trả về status: {response.status_code}")
            return False
            
    except requests.exceptions.RequestException as e:
        print(f"  [X] API không kết nối được: {e}")
        print(f"       Hãy đảm bảo backend đang chạy tại {base_url}")
        return False


def check_frontend():
    """Kiểm tra Frontend"""
    print("Kiểm tra Frontend...")
    base_url = "http://localhost:5173"
    
    try:
        start_time = time.time()
        response = requests.get(base_url, timeout=5)
        response_time = (time.time() - start_time) * 1000
        
        if response.status_code == 200:
            print(f"  [OK] Frontend hoạt động ({response_time:.2f}ms)")
            return True
        else:
            print(f"  [X] Frontend trả về status: {response.status_code}")
            return False
            
    except requests.exceptions.RequestException as e:
        print(f"  [X] Frontend không kết nối được: {e}")
        print(f"       Hãy đảm bảo frontend đang chạy tại {base_url}")
        return False


def check_disk_space():
    """Kiểm tra dung lượng ổ đĩa"""
    print("Kiểm tra dung lượng ổ đĩa...")
    try:
        import shutil
        total, used, free = shutil.disk_usage(".")
        free_gb = free / (1024**3)
        print(f"  [OK] Dung lượng trống: {free_gb:.2f} GB")
        
        if free_gb < 1:
            print("  [!] Cảnh báo: Dung lượng trống thấp (< 1GB)")
            return False
        
        return True
        
    except Exception as e:
        print(f"  [X] Lỗi kiểm tra dung lượng: {e}")
        return False


def main():
    """Main function"""
    print("=" * 50)
    print("KIỂM TRA SỨC KHỎE HỆ THỐNG")
    print("=" * 50)
    print()
    
    results = []
    
    # Kiểm tra database
    results.append(("Database", check_database()))
    
    # Kiểm tra PostGIS
    results.append(("PostGIS", check_postgis()))
    
    # Kiểm tra API
    results.append(("API", check_api()))
    
    # Kiểm tra Frontend
    results.append(("Frontend", check_frontend()))
    
    # Kiểm tra dung lượng
    results.append(("Disk Space", check_disk_space()))
    
    # Tổng kết
    print("\n" + "=" * 50)
    print("KẾT QUẢ")
    print("=" * 50)
    
    for name, result in results:
        status = "✓ OK" if result else "✗ FAIL"
        print(f"{status} - {name}")
    
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    print(f"\nTổng kết: {passed}/{total} checks passed")
    
    if passed == total:
        print("\n[OK] Hệ thống khỏe mạnh!")
    else:
        print("\n[!] Hệ thống có vấn đề!")
        print("Vui lòng kiểm tra lại cấu hình.")
        sys.exit(1)


if __name__ == "__main__":
    main()
