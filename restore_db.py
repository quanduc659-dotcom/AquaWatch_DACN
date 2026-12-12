# -*- coding: utf-8 -*-
"""
Script restore database
"""

import sys
import os


def restore_database(backup_file):
    """Restore database từ file backup"""
    if not os.path.exists(backup_file):
        print(f"[X] File backup không tồn tại: {backup_file}")
        return False
    
    print(f"Đang restore database từ {backup_file}...")
    
    try:
        import subprocess
        
        # Restore database
        cmd = f"psql -U postgres web_gis_db < {backup_file}"
        result = subprocess.run(cmd, shell=True, capture_output=True, text=True)
        
        if result.returncode == 0:
            print("[OK] Restore thành công")
            return True
        else:
            print(f"[X] Restore thất bại: {result.stderr}")
            return False
            
    except Exception as e:
        print(f"[X] Lỗi restore: {e}")
        return False


def main():
    """Main function"""
    if len(sys.argv) < 2:
        print("Cách sử dụng: python restore_db.py <backup_file.sql>")
        sys.exit(1)
    
    backup_file = sys.argv[1]
    
    print("=========================================")
    print("RESTORE DATABASE WEB GIS")
    print("=========================================")
    print(f"File backup: {backup_file}")
    print("")
    
    if restore_database(backup_file):
        print("\n[OK] Restore hoàn tất!")
    else:
        print("\n[X] Restore thất bại!")
        sys.exit(1)


if __name__ == "__main__":
    main()
