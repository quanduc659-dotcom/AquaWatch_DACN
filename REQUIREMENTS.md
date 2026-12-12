# Yêu cầu hệ thống Web GIS

## 1. Functional Requirements

### 1.1. Quản lý bản đồ số không gian đa lớp
- **FR-001**: Hiển thị ranh giới 22 quận/huyện/TP. Thủ Đức
- **FR-002**: Hiển thị mạng lưới sông rạch nội thành & sông Sài Gòn - Đồng Nai
- **FR-003**: Hiển thị hơn 500 điểm xả thải (giai đoạn 2020-2026)
- **FR-004**: Hỗ trợ zoom in/out, pan, rotate bản đồ
- **FR-005**: Hỗ trợ các lớp dữ liệu (layers) khác nhau
- **FR-006**: Hỗ trợ tìm kiếm địa điểm
- **FR-007**: Hỗ trợ đo khoảng cách và diện tích

### 1.2. Đối sánh tiêu chuẩn môi trường QCVN
- **FR-008**: Tự động tra cứu Kq theo lưu lượng nguồn tiếp nhận Q
- **FR-009**: Tự động tra cứu Kf theo lưu lượng nguồn thải F
- **FR-010**: Tính toán Cmax = C × Kq × Kf
- **FR-011**: Gán nhãn trạng thái: DAT, CANH_BAO, VI_PHAM
- **FR-012**: Hỗ trợ QCVN 40:2011/BTNMT (nước thải công nghiệp)
- **FR-013**: Hỗ trợ QCVN 14:2008/BTNMT (nước thải sinh hoạt)
- **FR-014**: Hỗ trợ các chỉ số: pH, COD, BOD5, SS, dầu mỡ, kim loại nặng
- **FR-015**: Hiển thị kết quả đối chiếu trên bản đồ

### 1.3. Phân tích vùng đệm ảnh hưởng sự cố
- **FR-016**: Hỗ trợ ST_Buffer với bán kính 200m, 500m, 1km, 5km
- **FR-017**: Chuyển đổi tọa độ EPSG 4326 → 5899 → 4326
- **FR-018**: Trả về GeoJSON vùng đệm
- **FR-019**: Danh sách đối tượng nhạy cảm bị ảnh hưởng
- **FR-020**: Đếm số người dân trong vùng đệm
- **FR-021**: Hiển thị vùng đệm trên bản đồ

### 1.4. Trực quan hóa chuỗi thời gian
- **FR-022**: Time-Slider 2020-2026
- **FR-023**: Thanh trượt theo tháng/năm
- **FR-024**: Dữ liệu NDWI Sentinel-2 từ Google Earth Engine
- **FR-025**: Mật độ ô nhiễm theo thời gian
- **FR-026**: Biểu đồ xu hướng ô nhiễm 6 năm
- **FR-027**: Biểu đồ Top 10 cơ sở nguy cơ cao

### 1.5. Cổng phản ánh môi trường
- **FR-028**: Mobile-first UI
- **FR-029**: Nút "Lấy vị trí GPS hiện tại"
- **FR-030**: Form nhập thông tin phản ánh
- **FR-031**: Upload ảnh hiện trường
- **FR-032**: Gửi phản ánh
- **FR-033**: Theo dõi trạng thái phản ánh

### 1.6. Xuất báo cáo
- **FR-034**: Xuất báo cáo thống kê Excel
- **FR-035**: Xuất biên bản kiểm tra PDF
- **FR-036**: QR Code xác thực biên bản
- **FR-037**: Snapshot bản đồ tĩnh
- **FR-038**: Báo cáo theo khoảng thời gian
- **FR-039**: Báo cáo theo điểm xả thải
- **FR-040**: Báo cáo theo quận/huyện

### 1.7. Quản lý người dùng
- **FR-041**: Đăng nhập/đăng xuất
- **FR-042**: Phân quyền RBAC
- **FR-043**: Quản lý người dùng (admin)
- **FR-044**: Quản lý vai trò và quyền
- **FR-045**: Lịch sử đăng nhập

### 1.8. Quản lý dữ liệu
- **FR-046**: CRUD cho tất cả các bảng
- **FR-047**: Import/export dữ liệu
- **FR-048**: Validation dữ liệu
- **FR-049**: Backup và restore
- **FR-050**: Audit log

## 2. Non-Functional Requirements

### 2.1. Performance
- **NFR-001**: API response time < 500ms
- **NFR-002**: Page load time < 3 giây
- **NFR-003**: Hỗ trợ 1000 concurrent users
- **NFR-004**: Database query time < 1 giây
- **NFR-005**: File upload < 10MB

### 2.2. Security
- **NFR-006**: HTTPS encryption
- **NFR-007**: JWT authentication
- **NFR-008**: Role-based access control
- **NFR-009**: SQL injection prevention
- **NFR-010**: XSS prevention
- **NFR-011**: CSRF protection
- **NFR-012**: Password hashing
- **NFR-013**: Rate limiting

### 2.3. Reliability
- **NFR-014**: 99.9% uptime
- **NFR-015**: Data backup daily
- **NFR-016**: Disaster recovery plan
- **NFR-017**: Error handling
- **NFR-018**: Logging

### 2.4. Usability
- **NFR-019**: Responsive design
- **NFR-020**: Mobile-friendly
- **NFR-021**: Intuitive UI/UX
- **NFR-022**: Help documentation
- **NFR-023**: Training materials

### 2.5. Maintainability
- **NFR-024**: Clean code
- **NFR-025**: Documentation
- **NFR-026**: Version control
- **NFR-027**: CI/CD pipeline
- **NFR-028**: Code review
- **NFR-029**: Unit tests
- **NFR-030**: Integration tests

### 2.6. Scalability
- **NFR-031**: Horizontal scaling
- **NFR-032**: Vertical scaling
- **NFR-033**: Load balancing
- **NFR-034**: Caching
- **NFR-035**: Database replication

### 2.7. Compatibility
- **NFR-036**: Chrome, Firefox, Safari, Edge
- **NFR-037**: Windows, Mac, Linux
- **NFR-038**: Mobile browsers
- **NFR-039**: Python 3.10+
- **NFR-040**: PostgreSQL 15+

## 3. Data Requirements

### 3.1. Spatial Data
- **DR-001**: Ranh giới quận/huyện (MultiPolygon, EPSG 4326)
- **DR-002**: Sông rạch (LineString, EPSG 4326)
- **DR-003**: Điểm xả thải (Point, EPSG 4326)
- **DR-004**: Vùng đệm (Polygon, EPSG 4326)
- **DR-005**: NDWI khu vực (MultiPolygon, EPSG 4326)

### 3.2. Attribute Data
- **DR-006**: Thông tin quận/huyện
- **DR-007**: Thông tin sông rạch
- **DR-008**: Thông tin cơ sở xả thải
- **DR-009**: Thông tin điểm xả thải
- **DR-010**: Kết quả quan trắc
- **DR-011**: Phản ánh cộng đồng
- **DR-012**: Dữ liệu NDWI
- **DR-013**: Thông tin người dùng
- **DR-014**: Phiên bản QCVN

### 3.3. Data Quality
- **DR-015**: Data validation
- **DR-016**: Data consistency
- **DR-017**: Data accuracy
- **DR-018**: Data completeness
- **DR-019**: Data timeliness

## 4. User Requirements

### 4.1. End Users
- **UR-001**: Quản lý môi trường
- **UR-002**: Chuyên viên kỹ thuật
- **UR-003**: Người dân
- **UR-004**: Nhà nghiên cứu
- **UR-005**: Chính quyền địa phương

### 4.2. User Stories

#### US-001: Quản lý môi trường xem bản đồ
**As a** Quản lý môi trường
**I want to** xem bản đồ các điểm xả thải
**So that** tôi có thể giám sát tình hình ô nhiễm

**Acceptance Criteria:**
- Bản đồ hiển thị đầy đủ các lớp
- Marker hiển thị đúng màu theo trạng thái
- Popup hiển thị thông tin chi tiết
- Có thể lọc theo quận/huyện, loại xả thải

#### US-002: Chuyên viên nhập dữ liệu quan trắc
**As a** Chuyên viên kỹ thuật
**I want to** nhập kết quả quan trắc
**So that** hệ thống có thể tự động đối chiếu QCVN

**Acceptance Criteria:**
- Form nhập liệu đầy đủ các chỉ số
- Tự động tính toán Cmax
- Tự động gán trạng thái
- Lưu dữ liệu thành công

#### US-003: Người dân gửi phản ánh
**As a** Người dân
**I want to** gửi phản ánh về ô nhiễm môi trường
**So that** cơ quan chức năng có thể xử lý

**Acceptance Criteria:**
- Mobile-friendly UI
- Có thể lấy vị trí GPS
- Có thể upload ảnh
- Nhận thông báo xác nhận

#### US-004: Quản lý xuất báo cáo
**As a** Quản lý môi trường
**I want to** xuất báo cáo thống kê
**So that** tôi có thể báo cáo cấp trên

**Acceptance Criteria:**
- Có thể chọn khoảng thời gian
- Có thể chọn điểm xả thải
- Export Excel và PDF
- Có QR Code xác thực

## 5. Constraints

### 5.1. Technical Constraints
- **TC-001**: Phải sử dụng PostgreSQL + PostGIS
- **TC-002**: Phải sử dụng FastAPI cho backend
- **TC-003**: Phải sử dụng React cho frontend
- **TC-004**: Phải hỗ trợ SRID 4326 và 5899
- **TC-005**: Phải tích hợp Google Earth Engine

### 5.2. Business Constraints
- **BC-001**: Phải tuân thủ QCVN 40:2011/BTNMT
- **BC-002**: Phải tuân thủ QCVN 14:2008/BTNMT
- **BC-003**: Phải bảo mật dữ liệu cá nhân
- **BC-004**: Phải tuân thủ quy định về dữ liệu mở

### 5.3. Resource Constraints
- **RC-001**: Ngân sách hạn chế
- **RC-002**: Thời gian phát triển 7 tuần
- **RC-003**: Đội ngũ phát triển nhỏ
- **RC-004**: Phải sử dụng open source

## 6. Assumptions

- **A-001**: Người dùng có kiến thức cơ bản về máy tính
- **A-002**: Người dùng có internet để truy cập hệ thống
- **A-003**: Dữ liệu đầu vào được cung cấp đầy đủ
- **A-004**: Server có đủ tài nguyên để chạy hệ thống
- **A-005**: Người dùng sẽ được đào tạo sử dụng hệ thống

## 7. Dependencies

### 7.1. External Dependencies
- **ED-001**: PostgreSQL 15+
- **ED-002**: PostGIS 3.3+
- **ED-003**: Python 3.10+
- **ED-004**: Node.js 18+
- **ED-005**: Google Earth Engine API

### 7.2. Internal Dependencies
- **ID-001**: Backend API
- **ID-002**: Frontend UI
- **ID-003**: Database
- **ID-004**: Authentication service
- **ID-005**: Report service

## 8. Risks

### 8.1. Technical Risks
- **TR-001**: Phức tạp của GIS technology
- **TR-002**: Hiệu suất khi xử lý dữ liệu lớn
- **TR-003**: Tích hợp với Google Earth Engine
- **TR-004**: Bảo mật dữ liệu không gian

### 8.2. Business Risks
- **BR-001**: Người dùng không chấp nhận hệ thống
- **BR-002**: Dữ liệu không chính xác
- **BR-003**: Yêu cầu thay đổi thường xuyên
- **BR-004**: Ngân sách không đủ

## 9. Success Metrics

### 9.1. Technical Metrics
- **SM-001**: System uptime > 99.9%
- **SM-002**: API response time < 500ms
- **SM-003**: Page load time < 3 giây
- **SM-004**: Zero critical bugs
- **SM-005**: 100% test coverage

### 9.2. Business Metrics
- **BM-001**: 1000+ active users
- **BM-002**: 500+ phản ánh được xử lý
- **BM-003**: 100+ báo cáo được xuất
- **BM-004**: User satisfaction > 80%
- **BM-005**: System adoption > 90%
