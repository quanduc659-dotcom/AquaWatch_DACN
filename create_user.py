# -*- coding: utf-8 -*-
"""
Script tạo người dùng mới
Cách dùng: python create_user.py <ten_dang_nhap> <mat_khau> <ho_ten> <email> <vai_tro>
Vai trò: ROLE_ADMIN | ROLE_INSPECTOR | ROLE_CITIZEN
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

import bcrypt
from app.database import SessionLocal
from app.models.models import NguoiDung


def create_user(ten_dang_nhap, mat_khau, ho_ten, email, vai_tro):
    """Tạo người dùng mới (hash bcrypt)"""
    db = SessionLocal()
    try:
        existing = db.query(NguoiDung).filter(
            NguoiDung.ten_dang_nhap == ten_dang_nhap).first()
        if existing:
            print(f"[X] User {ten_dang_nhap} đã tồn tại")
            return False

        if vai_tro not in ('ROLE_ADMIN', 'ROLE_INSPECTOR', 'ROLE_CITIZEN'):
            print(f"[X] Vai trò không hợp lệ: {vai_tro}")
            return False

        mat_khau_hash = bcrypt.hashpw(
            mat_khau.encode('utf-8')[:72], bcrypt.gensalt()
        ).decode('utf-8')

        user = NguoiDung(
            ten_dang_nhap=ten_dang_nhap,
            mat_khau_hash=mat_khau_hash,
            ho_ten=ho_ten,
            email=email,
            vai_tro=vai_tro
        )

        db.add(user)
        db.commit()
        db.refresh(user)

        print(f"[OK] Đã tạo user: {ten_dang_nhap}")
        print(f"  Họ tên: {ho_ten}")
        print(f"  Email: {email}")
        print(f"  Vai trò: {vai_tro}")
        return True

    except Exception as e:
        print(f"[X] Lỗi tạo user: {e}")
        db.rollback()
        return False
    finally:
        db.close()


def main():
    if len(sys.argv) < 6:
        print("Cách sử dụng: python create_user.py <ten_dang_nhap> <mat_khau> <ho_ten> <email> <vai_tro>")
        print("Vai trò: ROLE_ADMIN, ROLE_INSPECTOR, ROLE_CITIZEN")
        sys.exit(1)

    ten_dang_nhap, mat_khau, ho_ten, email, vai_tro = sys.argv[1:6]

    print("=========================================")
    print("TẠO NGƯỜI DÙNG MỚI")
    print("=========================================")

    if create_user(ten_dang_nhap, mat_khau, ho_ten, email, vai_tro):
        print("\n[OK] Tạo user thành công!")
    else:
        print("\n[X] Tạo user thất bại!")
        sys.exit(1)


if __name__ == "__main__":
    main()
