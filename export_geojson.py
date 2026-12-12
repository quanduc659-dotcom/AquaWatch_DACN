# -*- coding: utf-8 -*-
"""
Script export dữ liệu GeoJSON từ database
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

import json
from sqlalchemy import text
from app.database import engine


def export_geojson(table_name, output_file):
    """Export dữ liệu từ database ra GeoJSON"""
    print(f"Đang export dữ liệu từ {table_name} ra {output_file}...")
    
    try:
        with engine.connect() as conn:
            # Lấy dữ liệu với geometry
            sql = f"""
                SELECT 
                    ST_AsGeoJSON(geom) as geometry,
                    *
                FROM {table_name}
            """
            
            result = conn.execute(text(sql))
            rows = result.fetchall()
            
            features = []
            for row in rows:
                # Lấy geometry
                geometry = row._mapping.get('geometry')
                if geometry:
                    geometry = json.loads(geometry)
                
                # Lấy properties (loại bỏ các cột geometry và id)
                properties = {}
                for key, value in row._mapping.items():
                    if key not in ['geometry', 'geom', 'id']:
                        properties[key] = value
                
                features.append({
                    'type': 'Feature',
                    'geometry': geometry,
                    'properties': properties
                })
            
            # Tạo GeoJSON
            geojson = {
                'type': 'FeatureCollection',
                'features': features
            }
            
            # Ghi file
            with open(output_file, 'w', encoding='utf-8') as f:
                json.dump(geojson, f, ensure_ascii=False, indent=2)
            
            print(f"[OK] Export thành công {len(features)} features")
            return True
            
    except Exception as e:
        print(f"[X] Lỗi export: {e}")
        return False


def main():
    """Main function"""
    if len(sys.argv) < 3:
        print("Cách sử dụng: python export_geojson.py <table_name> <output_file.geojson>")
        sys.exit(1)
    
    table_name = sys.argv[1]
    output_file = sys.argv[2]
    
    print("=========================================")
    print("EXPORT DỮ LIỆU GEOJSON")
    print("=========================================")
    print(f"Table: {table_name}")
    print(f"Output: {output_file}")
    print("")
    
    if export_geojson(table_name, output_file):
        print("\n[OK] Export hoàn tất!")
    else:
        print("\n[X] Export thất bại!")
        sys.exit(1)


if __name__ == "__main__":
    main()
