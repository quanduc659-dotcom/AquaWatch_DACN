# -*- coding: utf-8 -*-
"""
Script tối ưu database
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from app.database import engine
from sqlalchemy import text


def optimize_database():
    """Tối ưu database"""
    print("Đang tối ưu database...")
    
    try:
        with engine.connect() as conn:
            # Vacuum analyze
            print("  Đang chạy VACUUM ANALYZE...")
            conn.execute(text("VACUUM ANALYZE;"))
            
            # Reindex
            print("  Đang chạy REINDEX...")
            conn.execute(text("REINDEX DATABASE web_gis_db;"))
            
            # Update statistics
            print("  Đang cập nhật thống kê...")
            conn.execute(text("ANALYZE;"))
            
            # Kiểm tra kích thước database
            result = conn.execute(text("""
                SELECT 
                    pg_size_pretty(pg_database_size('web_gis_db')) as size,
                    pg_database_size('web_gis_db') as size_bytes
            """))
            row = result.fetchone()
            
            print(f"[OK] Tối ưu database thành công")
            print(f"  Kích thước database: {row.size}")
            
            return True
            
    except Exception as e:
        print(f"[X] Lỗi tối ưu database: {e}")
        return False


def check_indexes():
    """Kiểm tra indexes"""
    print("\nKiểm tra indexes...")
    
    try:
        with engine.connect() as conn:
            result = conn.execute(text("""
                SELECT 
                    schemaname,
                    tablename,
                    indexname,
                    indexdef
                FROM pg_indexes
                WHERE schemaname = 'public'
                ORDER BY tablename, indexname;
            """))
            
            indexes = result.fetchall()
            print(f"  Tìm thấy {len(indexes)} indexes")
            
            for idx in indexes:
                print(f"    {idx.tablename}.{idx.indexname}")
            
            return True
            
    except Exception as e:
        print(f"[X] Lỗi kiểm tra indexes: {e}")
        return False


def main():
    """Main function"""
    print("=========================================")
    print("TỐI ƯU DATABASE")
    print("=========================================")
    print("")
    
    # Tối ưu database
    if optimize_database():
        print("\n[OK] Tối ưu database thành công!")
    else:
        print("\n[X] Tối ưu database thất bại!")
    
    # Kiểm tra indexes
    check_indexes()


if __name__ == "__main__":
    main()
