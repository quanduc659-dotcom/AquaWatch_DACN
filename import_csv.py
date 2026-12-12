# -*- coding: utf-8 -*-
"""
Script import dữ liệu từ CSV vào database
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

import pandas as pd
from sqlalchemy import text
from app.database import engine


def import_csv(file_path, table_name, columns=None):
    """Import dữ liệu từ CSV vào database"""
    if not os.path.exists(file_path):
        print(f"[X] File không tồn tại: {file_path}")
        return False
    
    print(f"Đang import dữ liệu từ {file_path} vào {table_name}...")
    
    try:
        # Đọc file CSV
        df = pd.read_csv(file_path)
        
        if columns:
            df = df[columns]
        
        print(f"  Tìm thấy {len(df)} rows")
        
        # Import từng row
        with engine.connect() as conn:
            for i, row in df.iterrows():
                # Tạo SQL INSERT
                columns_list = ', '.join(row.index)
                placeholders = ', '.join([f':{col}' for col in row.index])
                
                sql = f"INSERT INTO {table_name} ({columns_list}) VALUES ({placeholders})"
                
                # Convert values
                values = {}
                for col, val in row.items():
                    if pd.isna(val):
                        values[col] = None
                    else:
                        values[col] = val
                
                conn.execute(text(sql), values)
                
                if (i + 1) % 100 == 0:
                    print(f"  Đã import {i + 1}/{len(df)} rows...")
        
        print(f"[OK] Import thành công {len(df)} rows")
        return True
        
    except Exception as e:
        print(f"[X] Lỗi import: {e}")
        return False


def main():
    """Main function"""
    if len(sys.argv) < 3:
        print("Cách sử dụng: python import_csv.py <file.csv> <table_name> [column1,column2,...]")
        sys.exit(1)
    
    file_path = sys.argv[1]
    table_name = sys.argv[2]
    columns = None
    
    if len(sys.argv) > 3:
        columns = sys.argv[3].split(',')
    
    print("=========================================")
    print("IMPORT DỮ LIỆU CSV")
    print("=========================================")
    print(f"File: {file_path}")
    print(f"Table: {table_name}")
    if columns:
        print(f"Columns: {columns}")
    print("")
    
    if import_csv(file_path, table_name, columns):
        print("\n[OK] Import hoàn tất!")
    else:
        print("\n[X] Import thất bại!")
        sys.exit(1)


if __name__ == "__main__":
    main()
