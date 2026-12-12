# Sơ đồ UML - Hệ thống Web GIS Quản lý Điểm Xả Thải Môi trường TP.HCM

Tài liệu này chứa các sơ đồ UML của hệ thống, viết bằng Mermaid
(có thể xem trực tiếp trên GitHub/GitLab hoặc VS Code với extension Mermaid).

---

## 1. Sơ đồ Use Case

```mermaid
graph LR
    subgraph Actors
        ADMIN((Quản trị viên<br/>ROLE_ADMIN))
        INSPECTOR((Thanh tra viên<br/>ROLE_INSPECTOR))
        CITIZEN((Người dân<br/>ROLE_CITIZEN))
        PUBLIC((Khách vãng lai))
    end

    subgraph System["Hệ thống Web GIS"]
        UC1[Đăng nhập / Đăng xuất]
        UC2[Xem bản đồ đa lớp]
        UC3[Truy vấn thuộc tính đối tượng]
        UC4[Phân tích vùng đệm ST_Buffer]
        UC5[Đối chiếu QCVN 40 / QCVN 14]
        UC6[Xem chuỗi thời gian Time-Slider]
        UC7[Xem dữ liệu NDWI Sentinel-2]
        UC8[Gửi phản ánh kèm GPS + ảnh]
        UC9[Xử lý phản ánh]
        UC10[Xuất báo cáo Excel / PDF]
        UC11[Quản lý người dùng RBAC]
        UC12[Import dữ liệu Excel/CSV]
        UC13[Export GeoJSON / Shapefile]
        UC14[Xem Dashboard thống kê]
    end

    ADMIN --> UC1 & UC2 & UC3 & UC4 & UC5 & UC6 & UC7 & UC9 & UC10 & UC11 & UC12 & UC13 & UC14
    INSPECTOR --> UC1 & UC2 & UC3 & UC4 & UC5 & UC6 & UC7 & UC9 & UC10 & UC12 & UC14
    CITIZEN --> UC1 & UC2 & UC8
    PUBLIC --> UC2 & UC3 & UC6 & UC7 & UC8
```

---

## 2. Sơ đồ Class (Database / Domain Model)

```mermaid
classDiagram
    class QuanHuyen {
        +int id
        +string ma_quan
        +string ten_quan
        +string loai
        +Geometry geom
    }

    class SongRach {
        +int id
        +string ten
        +string loai
        +float do_dai_km
        +Geometry geom
    }

    class CoSoXaThai {
        +int id
        +string ten_co_so
        +string ma_so_thue
        +string loai_hinh_sx
        +string dia_chi
        +int quan_huyen_id
        +Geometry geom
        +string trang_thai
    }

    class DiemXaThai {
        +int id
        +int ma_co_so
        +string ten_diem_xa
        +float luu_luong_thiet_ke
        +float luu_luong_tiep_nhan
        +string nguon_tiep_nhan
        +string qcvn_ap_dung
        +Geometry geom
    }

    class QuanTracMoiTruong {
        +int id
        +int diem_xa_id
        +datetime thoi_gian_do
        +float ph
        +float bod5
        +float cod
        +float tss
        +float nh4_plus
        +string trang_thai_qcvn
    }

    class NguoiDung {
        +int id
        +string ten_dang_nhap
        +string mat_khau_hash
        +string ho_ten
        +string vai_tro
        +int quan_huyen_id
    }

    class PhanAnhCongDong {
        +int id
        +int nguoi_dung_id
        +string ten_nguoi_gui
        +string noi_dung
        +string loai_phan_anh
        +string trang_thai
        +Geometry geom
    }

    class NDWITheoThang {
        +int diem_xa_id
        +int nam
        +int thang
        +float ndwi_mean
        +float ndwi_median
    }

    class PhienBanQCVN {
        +int id
        +string qcvn_code
        +string cot_ap_dung
        +json chi_so
        +json he_so_kq
        +json he_so_kf
    }

    QuanHuyen "1" --> "N" CoSoXaThai : quan_huyen_id
    QuanHuyen "1" --> "N" NguoiDung : quan_huyen_id
    CoSoXaThai "1" --> "N" DiemXaThai : ma_co_so
    DiemXaThai "1" --> "N" QuanTracMoiTruong : diem_xa_id
    DiemXaThai "1" --> "N" NDWITheoThang : diem_xa_id
    NguoiDung "1" --> "N" PhanAnhCongDong : nguoi_dung_id
    NguoiDung "1" --> "N" PhanAnhCongDong : nguoi_xu_ly
```

---

## 3. Sơ đồ Sequence - Đối chiếu QCVN & lưu quan trắc

```mermaid
sequenceDiagram
    actor User as Người dùng/Inspector
    participant FE as Frontend (React)
    participant API as FastAPI /api/gis
    participant SVC as qcvn_service
    participant DB as PostgreSQL/PostGIS

    User->>FE: Nhập chỉ số quan trắc
    FE->>API: POST /api/gis/qcvn/luu-quan-trac
    API->>DB: SELECT diem_xa_thai (lấy Q, F, qcvn_ap_dung)
    DB-->>API: diem_xa_thai record
    API->>SVC: doi_chieu_tat_ca_chi_so(chỉ số, Q, F, QCVN)
    loop từng chỉ số (pH, BOD5, COD, TSS, NH4+)
        SVC->>SVC: tinh_kq(Q), tinh_kf(F)
        SVC->>SVC: Cmax = C x Kq x Kf (QCVN40)<br/>Cmax = C (QCVN14)
        SVC->>SVC: gán DAT / CANH_BAO / VI_PHAM
    end
    SVC-->>API: trang_thai_tong + chi tiết
    API->>DB: INSERT quan_trac_moi_truong
    DB-->>API: OK
    API-->>FE: {id, trang_thai_tong, chi_tiet}
    FE-->>User: Hiển thị kết quả + tô màu marker
```

---

## 4. Sơ đồ Sequence - Phân tích vùng đệm (ST_Buffer)

```mermaid
sequenceDiagram
    actor User as Người dùng
    participant FE as Frontend
    participant API as FastAPI /api/gis
    participant DB as PostgreSQL/PostGIS

    User->>FE: Chọn điểm xả + bán kính (200/500/1000/5000m)
    FE->>API: POST /api/gis/vung-dem/phan-tich
    API->>DB: SELECT phan_tich_vung_dem(diem_id, r)
    Note over DB: EPSG 4326 -> 5899 (VN-2000)<br/>ST_Buffer(r mét)<br/>-> EPSG 4326
    DB-->>API: geometry vùng đệm
    API->>DB: SELECT * FROM tim_doi_tuong_nhay_cam(vung_dem)
    DB-->>API: quận/huyện, sông rạch, cơ sở đặc biệt bị ảnh hưởng
    API-->>FE: {vung_dem_geojson, danh_sach_nhay_cam}
    FE-->>User: Vẽ polygon vùng đệm + danh sách đối tượng
```

---

## 5. Sơ đồ Sequence - Xuất biên bản PDF (QR + snapshot)

```mermaid
sequenceDiagram
    actor User as Inspector/Admin
    participant FE as Frontend
    participant API as FastAPI /api/gis
    participant SVC as report_service
    participant DB as PostgreSQL/PostGIS

    User->>FE: Yêu cầu biên bản kiểm tra
    FE->>API: POST /api/gis/bao-cao/pdf {diem_xa_thai_id, tu_ngay, den_ngay}
    API->>SVC: tao_bien_ban_kiem_tra_pdf()
    SVC->>DB: SELECT diem_xa_thai + quan_trac trong kỳ
    DB-->>SVC: dữ liệu quan trắc
    SVC->>SVC: Sinh QR code PNG (mã biên bản)
    SVC->>SVC: Tạo map snapshot (PIL)
    SVC->>SVC: ReportLab dựng PDF A4
    SVC-->>API: filepath reports/bien_ban_*.pdf
    API-->>FE: {download_url: /downloads/...}
    FE-->>User: Tải biên bản PDF có QR + bản đồ
```

---

## 6. Kiến trúc 3 lớp (tham chiếu)

```mermaid
flowchart TB
    subgraph PL["Presentation Layer"]
        FE[React 18 + Vite<br/>Leaflet + Tailwind + Chart.js]
    end

    subgraph AL["Application Layer"]
        API[FastAPI REST API<br/>JWT Auth + RBAC]
        SVC[Services<br/>QCVN / Report / GIS]
        API --> SVC
    end

    subgraph DL["Database Layer"]
        PG[(PostgreSQL 15<br/>+ PostGIS 3.3<br/>GiST Index, SRID 4326/5899)]
    end

    FE -->|HTTP /api/*| API
    SVC -->|SQLAlchemy + GeoAlchemy2| PG
```
