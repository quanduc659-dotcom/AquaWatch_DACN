from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse
from app.config import settings
from app.database import Base, engine, SessionLocal
from app.models.models import ThongBao
from app.api.routes import router as api_router
from app.api.gis_routes import router as gis_router
import os

# Khởi tạo FastAPI app
app = FastAPI(
    title="Web GIS - Quản lý Điểm Xả Thải Môi trường TP.HCM",
    description="Hệ thống Web GIS quản lý và giám sát các điểm xả thải môi trường trên địa bàn TP. Hồ Chí Minh giai đoạn 2020-2026",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Cấu hình CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files cho uploads
if not os.path.exists(settings.UPLOAD_DIR):
    os.makedirs(settings.UPLOAD_DIR)
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# Mount reports directory
if not os.path.exists("reports"):
    os.makedirs("reports")
app.mount("/downloads", StaticFiles(directory="reports"), name="downloads")

# Include routers
app.include_router(api_router, prefix="/api", tags=["API"])
app.include_router(gis_router, prefix="/api/gis", tags=["GIS API"])


@app.get("/api-info")
async def api_info():
    """Thông tin API"""
    return {
        "message": "Web GIS API - Quản lý Điểm Xả Thải Môi trường TP.HCM",
        "version": "1.0.0",
        "docs": "/docs",
        "status": "running"
    }


# Serve frontend đã build (React SPA) trên cùng 1 port với backend
# Thứ tự quan trọng: mount /uploads, /downloads và /api phải đứng trước
FRONTEND_DIST = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "..", "frontend", "dist")
)
INDEX_HTML = os.path.join(FRONTEND_DIST, "index.html")

if os.path.exists(INDEX_HTML):
    # Serve thư mục assets tĩnh của Vite (JS/CSS hash)
    assets_dir = os.path.join(FRONTEND_DIST, "assets")
    if os.path.isdir(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    @app.get("/{full_path:path}", include_in_schema=False)
    async def serve_spa(request: Request, full_path: str):
        """SPA fallback: trả về index.html cho mọi route React Router,
        hoặc file tĩnh nếu tồn tại (favicon, v.v.)."""
        # Nếu request tới path của API/docs/uploads/downloads thì không xử lý ở đây
        if full_path.startswith(("api/", "api", "docs", "redoc", "openapi.json",
                                 "uploads/", "uploads", "downloads/", "downloads")):
            return JSONResponse({"detail": "Not Found"}, status_code=404)

        file_path = os.path.join(FRONTEND_DIST, full_path)
        if full_path and os.path.isfile(file_path):
            return FileResponse(file_path)
        return FileResponse(INDEX_HTML)
else:
    print(f"[WARN] Khong tim thay frontend build tai {FRONTEND_DIST}")
    print("       Chay 'npm run build' trong frontend/ de build giao dien.")
    print("       API van hoat dong tai http://localhost:8000/docs")


@app.on_event("startup")
async def startup_event():
    """Khởi động ứng dụng & đảm bảo bảng thông báo tồn tại"""
    try:
        Base.metadata.create_all(bind=engine)
        db = SessionLocal()
        if db.query(ThongBao).count() == 0:
            db.add_all([
                ThongBao(
                    vai_tro_nhan='ROLE_ADMIN',
                    tieu_de='Hệ thống sẵn sàng giám sát',
                    noi_dung='Trung tâm điều hành AquaWatch HCMC đang theo dõi 33 cơ sở & 33 điểm xả thải.',
                    loai='HE_THONG',
                    lien_ket='/dashboard',
                ),
                ThongBao(
                    vai_tro_nhan='ROLE_INSPECTOR',
                    tieu_de='Nhiệm vụ kiểm tra thực địa',
                    noi_dung='Kiểm tra các phản ánh cộng đồng chờ duyệt và mẫu quan trắc vượt ngưỡng QCVN.',
                    loai='CANH_BAO',
                    lien_ket='/van-hanh',
                ),
                ThongBao(
                    vai_tro_nhan='ROLE_CITIZEN',
                    tieu_de='Chào mừng đến Cổng Giám sát Cộng đồng',
                    noi_dung='Bạn có thể gửi phản ánh kèm ảnh & tọa độ GPS và theo dõi tiến độ xử lý tại đây.',
                    loai='TIEN_DO',
                    lien_ket='/phan-anh',
                ),
            ])
            db.commit()
        db.close()
    except Exception as e:
        print(f"[WARN] Startup init thong_bao: {e}")

    print("Web GIS API dang khoi dong...")
    print(f"Debug mode: {settings.DEBUG}")
    print(f"Database: {settings.DATABASE_URL}")
    if os.path.exists(INDEX_HTML):
        print("Frontend: http://localhost:8000")
    print("API Docs: http://localhost:8000/docs")


@app.on_event("shutdown")
async def shutdown_event():
    """Tắt ứng dụng"""
    print("Web GIS API dang tat...")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.DEBUG
    )
