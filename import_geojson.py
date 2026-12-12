# -*- coding: utf-8 -*-
"""
Script import dữ liệu GeoJSON vào database
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

import json
from sqlalchemy import text
from app.database import engine


def import_geojson(file_path, table_name):
    """Import dữ liệu GeoJSON vào database"""
    if not os.path.exists(file_path):
        print(f"[X] File không tồn tại: {file_path}")
        return False
    
    print(f"Đang import dữ liệu từ {file_path} vào {table_name}...")
    
    try:
        # Đọc file GeoJSON
        with open(file_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        
        # Kiểm tra format
        if data.get('type') != 'FeatureCollection':
            print("[X] File không phải GeoJSON FeatureCollection")
            return False
        
        features = data.get('features', [])
        print(f"  Tìm thấy {len(features)} features")
        
        # Import từng feature
        with engine.connect() as conn:
            for i, feature in enumerate(features, 1):
                geometry = feature.get('geometry')
                properties = feature.get('properties', {})
                
                if not geometry or not properties:
                    continue
                
                # Tạo GeoJSON string
                geojson_str = json.dumps(geometry)
                
                # Insert vào database
                # Lưu ý: Cần điều chỉnh SQL tùy theo table structure
                sql = f"""
                    INSERT INTO {table_name} (geom, properties)
                    VALUES (ST_GeomFromGeoJSON(:geojson), :properties::jsonb)
                """
                
                conn.execute(
                    text(sql),
                    {
                        "geojson": geojson_str,
                        "properties": json.dumps(properties)
                    }
                )
                
                if i % 10 == 0:
                    print(f"  Đã import {i}/{len(features)} features...")
        
        print(f"[OK] Import thành công {len(features)} features")
        return True
        
    except Exception as e:
        print(f"[X] Lỗi import: {e}")
        return False


def main():
    """Main function"""
    if len(sys.argv) < 3:
        print("Cách sử dụng: python import_geojson.py <file.geojson> <table_name>")
        sys.exit(1)
    
    file_path = sys.argv[1]
    table_name = sys.argv[2]
    
    print("=========================================")
    print("IMPORT DỮ LIỆU GEOJSON")
    print("=========================================")
    print(f"File: {file_path}")
    print(f"Table: {table_name}")
    print("")
    
    if import_geojson(file_path, table_name):
        print("\n[OK] Import hoàn tất!")
    else:
        print("\n[X] Import thất bại!")
        sys.exit(1)


if __name__ == "__main__":
    main()
