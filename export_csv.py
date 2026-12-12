# -*- coding: utf-8 -*-
"""
Script export dữ liệu ra CSV
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

import pandas as pd
from sqlalchemy import text
from app.database import engine


def export_csv(table_name, output_file, query=None):
    """Export dữ liệu ra CSV"""
    print(f"Đang export dữ liệu từ {table_name} ra {output_file}...")
    
    try:
        with engine.connect() as conn:
            if query:
                sql = query
            else:
                sql = f"SELECT * FROM {table_name}"
            
            # Đọc dữ liệu vào DataFrame
            df = pd.read_sql(text(sql), conn)
            
            # Ghi file CSV
            df.to_csv(output_file, index=False, encoding='utf-8-sig')
            
            print(f"[OK] Export thành công {len(df)} rows")
            return True
            
    except Exception as e:
        print(f"[X] Lỗi export: {e}")
        return False


def main():
    """Main function"""
    if len(sys.argv) < 3:
        print("Cách sử dụng: python export_csv.py <table_name> <output_file.csv> [query]")
        sys.exit(1)
    
    table_name = sys.argv[1]
    output_file = sys.argv[2]
    query = sys.argv[3] if len(sys.argv) > 3 else None
    
    print("=========================================")
    print("EXPORT DỮ LIỆU CSV")
    print("=========================================")
    print(f"Table: {table_name}")
    print(f"Output: {output_file}")
    if query:
        print(f"Query: {query}")
    print("")
    
    if export_csv(table_name, output_file, query):
        print("\n[OK] Export hoàn tất!")
    else:
        print("\n[X] Export thất bại!")
        sys.exit(1)


if __name__ == "__main__":
    main()
