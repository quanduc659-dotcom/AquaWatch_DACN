import React, { useState, useRef, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import { toast } from 'react-hot-toast'
import { Icon } from '@iconify/react'
import api from '../api/client'
import MapResizeFix from './MapResizeFix'
import {
  CameraIcon, MapPinIcon, PaperAirplaneIcon,
  CheckCircleIcon, ExclamationTriangleIcon, ClockIcon,
  ChatBubbleBottomCenterTextIcon, PhotoIcon,
  MagnifyingGlassIcon, ArrowPathIcon, XMarkIcon,
  SparklesIcon
} from '@heroicons/react/24/outline'

const MapFlyController = ({ flyTarget }) => {
  const map = useMap()
  useEffect(() => {
    if (flyTarget?.lat != null && flyTarget?.lng != null) {
      map.flyTo([flyTarget.lat, flyTarget.lng], flyTarget.zoom || 16, { duration: 0.7 })
    }
  }, [flyTarget, map])
  return null
}

const LocationPicker = ({ position, onPick }) => {
  useMapEvents({
    click(e) {
      onPick(e.latlng)
    },
  })

  if (!position) return null

  const pinIcon = L.divIcon({
    className: 'custom-marker',
    html: `<div style="
      background: #dc2626;
      width: 24px; height: 24px;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      border: 3px solid white;
      box-shadow: 0 4px 12px rgba(220,38,38,0.5);
      animation: bounce 1s infinite alternate;
    "><div style="transform:rotate(45deg);color:white;font-weight:bold;font-size:12px;text-align:center;line-height:18px">!</div></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 24],
  })

  return (
    <Marker position={position} icon={pinIcon}>
      <Popup>
        <div className="p-1 text-xs">
          <p className="font-bold text-red-600">Vị trí điểm phản ánh</p>
          <p className="font-mono mt-0.5">{position.lat.toFixed(6)}, {position.lng.toFixed(6)}</p>
        </div>
      </Popup>
    </Marker>
  )
}

const statusBadge = (st) => {
  switch (st) {
    case 'cho_duyet':
      return { label: 'Chờ kiểm duyệt', cls: 'chip-yellow' }
    case 'tiep_nhan':
      return { label: 'Đã kiểm duyệt & tiếp nhận', cls: 'chip-blue' }
    case 'phan_cong':
      return { label: 'Đã phân công', cls: 'chip-yellow' }
    case 'xu_ly':
      return { label: 'Đang xử lý', cls: 'chip-brown' }
    case 'dong':
      return { label: 'Đã hoàn tất', cls: 'chip-green' }
    case 'tu_choi':
      return { label: 'Đã từ chối (Không hợp lệ)', cls: 'chip-red' }
    default:
      return { label: st || 'Chờ kiểm duyệt', cls: 'chip-yellow' }
  }
}

const CitizenPortal = () => {
  const [searchParams] = useSearchParams()
  const [activeTab, setActiveTab] = useState(() => searchParams.get('tab') === 'list' ? 'list' : 'create') // 'create' | 'list'

  useEffect(() => {
    const t = searchParams.get('tab')
    if (t === 'list' || t === 'create') {
      setActiveTab(t)
    }
  }, [searchParams])
  const [position, setPosition] = useState(null)
  const [flyTarget, setFlyTarget] = useState(null)
  const [resolvingAddr, setResolvingAddr] = useState(false)
  const [formData, setFormData] = useState({
    ten_nguoi_gui: '',
    so_dien_thoai: '',
    email: '',
    dia_chi: '',
    noi_dung: '',
    loai_phan_anh: 'nuoc_o_nhiem',
    muc_do_uu_tien: 'trung_binh',
  })
  const [images, setImages] = useState([])
  const [camKet, setCamKet] = useState(false)
  const [loading, setLoading] = useState(false)
  const [reports, setReports] = useState([])
  const [loadingReports, setLoadingReports] = useState(false)
  const [filterType, setFilterType] = useState('ALL')
  const fileInputRef = useRef(null)

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files)
    if (images.length + files.length > 5) {
      toast.error('Tối đa 5 hình ảnh hiện trường')
      return
    }
    setImages(prev => [...prev, ...files])
  }

  const handleRemoveImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index))
  }

  const fillAddressFromCoords = async (lat, lng) => {
    setResolvingAddr(true)
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=vi`
      )
      if (res.ok) {
        const data = await res.json()
        if (data?.display_name) {
          setFormData(prev => ({ ...prev, dia_chi: data.display_name }))
          return
        }
      }
    } catch {
      // Fallback bên dưới nếu offline
    } finally {
      setResolvingAddr(false)
    }
    setFormData(prev => ({
      ...prev,
      dia_chi: prev.dia_chi || `Vị trí GPS (${lat.toFixed(5)}, ${lng.toFixed(5)})`,
    }))
  }

  const handleSelectLocation = (latlng, shouldZoom = false) => {
    setPosition(latlng)
    if (shouldZoom) {
      setFlyTarget({ lat: latlng.lat, lng: latlng.lng, zoom: 16, key: Date.now() })
    }
    fillAddressFromCoords(latlng.lat, latlng.lng)
  }

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      toast.loading('Đang định vị GPS thiết bị...', { id: 'gps' })
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude }
          handleSelectLocation(coords, true)
          toast.success('Đã lấy vị trí GPS và tự động điền địa chỉ!', { id: 'gps' })
        },
        (error) => {
          console.error('Error getting location:', error)
          toast.error('Không thể lấy vị trí GPS tự động. Vui lòng click chọn trực tiếp trên bản đồ.', { id: 'gps' })
        },
        { enableHighAccuracy: true, timeout: 8000 }
      )
    } else {
      toast.error('Trình duyệt không hỗ trợ Geolocation')
    }
  }

  const fetchReports = async () => {
    try {
      setLoadingReports(true)
      const res = await api.get('/api/phan-anh')
      setReports(res.data || [])
    } catch {
      toast.error('Không tải được danh sách phản ánh')
    } finally {
      setLoadingReports(false)
    }
  }

  useEffect(() => {
    if (activeTab === 'list') {
      fetchReports()
    }
  }, [activeTab])

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!position) {
      toast.error('Vui lòng chọn vị trí xảy ra sự cố trên bản đồ')
      return
    }

    if (!formData.noi_dung.trim() || formData.noi_dung.trim().length < 10) {
      toast.error('Vui lòng mô tả chi tiết nội dung phản ánh (tối thiểu 10 ký tự)')
      return
    }

    if (!camKet) {
      toast.error('Vui lòng tích chọn cam kết thông tin trung thực trước khi gửi')
      return
    }

    try {
      setLoading(true)

      // Upload images nếu có
      const uploadedImages = []
      for (const image of images) {
        const formDataUpload = new FormData()
        formDataUpload.append('file', image)

        try {
          const res = await api.post('/api/gis/upload/anh', formDataUpload, {
            headers: { 'Content-Type': 'multipart/form-data' }
          })
          if (res.data?.url) {
            uploadedImages.push(res.data.url)
          }
        } catch {
          console.warn('Lỗi tải 1 ảnh, bỏ qua ảnh này')
        }
      }

      const submitData = {
        ten_nguoi_gui: formData.ten_nguoi_gui || 'Người dân ẩn danh',
        so_dien_thoai: formData.so_dien_thoai,
        dia_chi: formData.dia_chi,
        noi_dung: formData.noi_dung,
        loai_phan_anh: formData.loai_phan_anh,
        muc_do_uu_tien: formData.muc_do_uu_tien,
        hinh_anh: uploadedImages,
        lon: position.lng,
        lat: position.lat
      }

      await api.post('/api/phan-anh', submitData)

      toast.success('Đã ghi nhận phản ánh! Hồ sơ đang ở trạng thái Chờ kiểm duyệt để cán bộ xác minh trước khi công khai.')

      // Reset form
      setFormData({
        ten_nguoi_gui: '',
        so_dien_thoai: '',
        email: '',
        dia_chi: '',
        noi_dung: '',
        loai_phan_anh: 'nuoc_o_nhiem',
        muc_do_uu_tien: 'trung_binh',
      })
      setPosition(null)
      setImages([])
      setCamKet(false)
      setActiveTab('list')

    } catch (error) {
      console.error('Error submitting feedback:', error)
      toast.error(error.response?.data?.detail || 'Lỗi gửi phản ánh môi trường')
    } finally {
      setLoading(false)
    }
  }

  const filteredReports = reports.filter(r => {
    if (filterType === 'ALL') return true
    return r.loai_phan_anh === filterType
  })

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      {/* Banner */}
      <div className="page-hero min-h-[190px] flex items-end p-6 md:p-8">
        <img
          src="/images/citizen-report.jpg"
          alt="Cộng đồng phản ánh môi trường"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="page-hero-overlay" />
        <div className="relative z-10 text-white max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/25 border border-emerald-400/30 text-emerald-200 text-xs font-semibold uppercase tracking-wider mb-2">
            <SparklesIcon className="h-4 w-4 text-emerald-300" />
            Cổng Dịch Vụ Công Môi Trường Đô Thị
          </span>
          <h1 className="text-2xl md:text-3xl font-bold leading-tight">
            Tiếp Nhận Phản Ánh Ô Nhiễm Xả Thải
          </h1>
          <p className="text-white/85 text-xs md:text-sm mt-1">
            Định vị GPS chính xác, chụp ảnh hiện trường, theo dõi quy trình xác minh và xử lý công khai.
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-2 border-b border-stone-200 pb-1">
        <button
          onClick={() => setActiveTab('create')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all ${
            activeTab === 'create'
              ? 'bg-sky-600 text-white shadow-md shadow-sky-600/25'
              : 'bg-white text-stone-600 hover:bg-stone-50 border border-stone-200'
          }`}
        >
          <PaperAirplaneIcon className="h-4 w-4" />
          Gửi Phản Ánh Mới
        </button>
        <button
          onClick={() => setActiveTab('list')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all ${
            activeTab === 'list'
              ? 'bg-emerald-700 text-white shadow-md shadow-emerald-700/25'
              : 'bg-white text-stone-600 hover:bg-stone-50 border border-stone-200'
          }`}
        >
          <ChatBubbleBottomCenterTextIcon className="h-4 w-4" />
          Theo Dõi Danh Sách Sự Cố ({reports.length})
        </button>
      </div>

      {/* TAB 1: FORM GỬI PHẢN ÁNH */}
      {activeTab === 'create' && (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Map Section */}
          <div className="card space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-bold text-stone-900 text-base flex items-center gap-2">
                  <MapPinIcon className="w-5 h-5 text-red-600" />
                  <span>Bước 1: Xác định tọa độ vị trí sự cố</span>
                </h3>
                <p className="text-xs text-stone-500">
                  Click trực tiếp lên bản đồ hoặc dùng GPS tự động
                </p>
              </div>
              <button
                type="button"
                onClick={getCurrentLocation}
                className="btn-primary btn-sm flex items-center gap-1.5 self-start sm:self-auto"
              >
                <MapPinIcon className="w-4 h-4" />
                <span>Lấy GPS hiện tại</span>
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden border border-stone-300 shadow-inner">
              <MapContainer
                center={[10.8231, 106.6297]}
                zoom={12}
                style={{ height: '380px', width: '100%' }}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution="&copy; OpenStreetMap"
                />
                <MapResizeFix />
                <MapFlyController flyTarget={flyTarget} />
                <LocationPicker position={position} onPick={(ll) => handleSelectLocation(ll, true)} />
              </MapContainer>
            </div>

            {position ? (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs">
                <span className="text-emerald-800 font-medium flex items-center gap-1">
                  <Icon icon="carbon:location-filled" className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                  Tọa độ đã chọn: <b>{position.lat.toFixed(6)}</b>, <b>{position.lng.toFixed(6)}</b> (WGS-84)
                </span>
                <button
                  type="button"
                  onClick={() => setPosition(null)}
                  className="text-red-600 hover:underline font-semibold"
                >
                  Chọn lại
                </button>
              </div>
            ) : (
              <p className="text-xs text-amber-700 italic">
                * Chưa chọn tọa độ. Vui lòng bấm lên bản đồ vào vị trí xảy ra nguồn xả ô nhiễm.
              </p>
            )}
          </div>

          {/* Form details */}
          <div className="card space-y-4">
            <h3 className="font-bold text-stone-900 text-base flex items-center gap-2 border-b border-stone-100 pb-3">
              <ChatBubbleBottomCenterTextIcon className="w-5 h-5 text-sky-700" />
              <span>Bước 2: Thông tin chi tiết phản ánh</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="input-group">
                <label className="label-field">Họ và tên người phản ánh</label>
                <input
                  type="text"
                  name="ten_nguoi_gui"
                  value={formData.ten_nguoi_gui}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="Ví dụ: Nguyễn Văn A (hoặc để trống)"
                />
              </div>

              <div className="input-group">
                <label className="label-field">Số điện thoại liên hệ (bảo mật)</label>
                <input
                  type="tel"
                  name="so_dien_thoai"
                  value={formData.so_dien_thoai}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="09xx xxx xxx"
                />
              </div>

              <div className="input-group">
                <label className="label-field">Email thông báo kết quả</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="name@example.com"
                />
              </div>

              <div className="input-group">
                <label className="label-field">
                  Địa chỉ/Tuyến đường phát hiện
                  {resolvingAddr && <span className="ml-2 text-[11px] text-sky-600 font-normal">Đang tra cứu địa chỉ...</span>}
                </label>
                <input
                  type="text"
                  name="dia_chi"
                  value={formData.dia_chi}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="Tự động điền khi lấy GPS hoặc nhập tay..."
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="input-group">
                <label className="label-field">Phân loại sự cố môi trường</label>
                <select
                  name="loai_phan_anh"
                  value={formData.loai_phan_anh}
                  onChange={handleInputChange}
                  className="input-field"
                >
                  <option value="nuoc_o_nhiem">Nước thải xả chui / đổi màu đen ngòm</option>
                  <option value="mui_hoi">Mùi hóa chất, khí độc hại nồng nặc</option>
                  <option value="chat_thai">Đổ trộm rác thải, bùn thải công nghiệp</option>
                  <option value="mau_nuoc">Bọt nổi trắng xoá / váng dầu lan rộng</option>
                  <option value="ca_chet">Cá chết hàng loạt trên kênh rạch</option>
                  <option value="khac">Vấn đề ô nhiễm khác</option>
                </select>
              </div>

              <div className="input-group">
                <label className="label-field">Mức độ khẩn cấp</label>
                <select
                  name="muc_do_uu_tien"
                  value={formData.muc_do_uu_tien}
                  onChange={handleInputChange}
                  className="input-field"
                >
                  <option value="thap">Mức độ thấp (Theo dõi định kỳ)</option>
                  <option value="trung_binh">Trung bình (Cần kiểm tra sớm)</option>
                  <option value="cao">Mức độ cao (Ảnh hưởng trực tiếp đời sống)</option>
                  <option value="khan_cap">Khẩn cấp (Nguy cơ tràn hóa chất, ô nhiễm nguồn cấp nước)</option>
                </select>
              </div>
            </div>

            <div className="input-group pt-2">
              <label className="label-field">
                Mô tả hiện trường chi tiết <span className="text-red-500">*</span>
              </label>
              <textarea
                name="noi_dung"
                value={formData.noi_dung}
                onChange={handleInputChange}
                rows={3}
                className="input-field resize-none"
                placeholder="Mô tả cụ thể: thời điểm xả thải, màu sắc nước, mùi hôi, cơ sở nghi vấn nếu có..."
                required
              />
            </div>
          </div>

          {/* Image Upload Section */}
          <div className="card space-y-4">
            <h3 className="font-bold text-stone-900 text-base flex items-center gap-2 border-b border-stone-100 pb-3">
              <PhotoIcon className="w-5 h-5 text-emerald-700" />
              <span>Bước 3: Đính kèm hình ảnh / bằng chứng hiện trường (tùy chọn)</span>
            </h3>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageUpload}
              accept="image/*"
              multiple
              className="hidden"
            />

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn-secondary btn-sm flex items-center gap-2"
              >
                <CameraIcon className="w-4 h-4 text-emerald-600" />
                <span>Tải ảnh từ máy / Chụp ảnh</span>
              </button>
              <span className="text-xs text-stone-500">
                (Tối đa 5 ảnh JPG/PNG, dung lượng &lt; 5MB mỗi ảnh)
              </span>
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
                {images.map((image, index) => (
                  <div key={index} className="relative group rounded-xl overflow-hidden border border-stone-200 aspect-video bg-stone-100">
                    <img
                      src={URL.createObjectURL(image)}
                      alt={`Preview ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index)}
                      className="absolute top-1.5 right-1.5 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs shadow hover:bg-red-700 transition"
                      title="Xóa ảnh"
                    >
                      <XMarkIcon className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Cơ chế kiểm duyệt & Cam kết trung thực */}
          <div className="card border border-amber-200 bg-amber-50/70 space-y-3">
            <div className="flex items-start gap-2.5 text-xs text-amber-900">
              <ExclamationTriangleIcon className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Cơ chế Kiểm duyệt &amp; Chống tin giả / Vu khống</p>
                <p className="mt-0.5 text-amber-800 leading-relaxed">
                  Phản ánh mới gửi sẽ ở trạng thái <b>Chờ kiểm duyệt</b> (chưa công khai lên bản đồ chung). Cán bộ chuyên trách sẽ đối chiếu tọa độ, hình ảnh hiện trường và kiểm tra thực tế trước khi duyệt công khai hoặc từ chối nếu phát hiện thông tin sai sự thật.
                </p>
              </div>
            </div>
            <label className="flex items-start gap-2.5 cursor-pointer select-none pt-1 border-t border-amber-200/80">
              <input
                type="checkbox"
                checked={camKet}
                onChange={(e) => setCamKet(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-amber-400 text-emerald-600 focus:ring-emerald-500"
                required
              />
              <span className="text-xs font-medium text-stone-800">
                Tôi cam đoan thông tin, tọa độ và hình ảnh phản ánh là đúng sự thật; hoàn toàn chịu trách nhiệm nếu cố tình vu khống, gây ảnh hưởng đến uy tín tổ chức/doanh nghiệp. <span className="text-red-500">*</span>
              </span>
            </label>
          </div>

          {/* Submit Button */}
          <div className="flex justify-center pt-2">
            <button
              type="submit"
              disabled={loading || !position || !camKet}
              className="btn-success px-10 py-3.5 text-base shadow-lg disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                  <span>Đang gửi phản ánh...</span>
                </>
              ) : (
                <>
                  <PaperAirplaneIcon className="w-5 h-5" />
                  <span>Gửi Thông Tin Phản Ánh Môi Trường</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: DANH SÁCH & THEO DÕI SỰ CỐ */}
      {activeTab === 'list' && (
        <div className="space-y-4">
          <div className="card flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-stone-600">Lọc theo loại:</span>
              <select
                className="input-field !py-1.5 !text-xs w-auto"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
              >
                <option value="ALL">Tất cả vấn đề</option>
                <option value="nuoc_o_nhiem">Nước ô nhiễm</option>
                <option value="mui_hoi">Mùi hôi / khí thải</option>
                <option value="chat_thai">Chất thải / rác xả trộm</option>
                <option value="mau_nuoc">Màu nước bất thường</option>
                <option value="ca_chet">Cá chết</option>
              </select>
            </div>
            <button
              onClick={fetchReports}
              className="btn-secondary btn-sm flex items-center gap-1.5"
            >
              <ArrowPathIcon className="h-4 w-4" />
              Làm mới danh sách
            </button>
          </div>

          {loadingReports ? (
            <div className="text-center py-12 text-stone-400">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-emerald-600 border-t-transparent mx-auto" />
              <p className="mt-2 text-sm">Đang tải danh sách phản ánh...</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredReports.map((r) => {
                const badge = statusBadge(r.trang_thai)
                return (
                  <div key={r.id} className="card hover:shadow-md transition-shadow">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 border-b border-stone-100 pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-sky-800">#{r.id}</span>
                          <span className="font-bold text-stone-900">{r.ten_nguoi_gui || 'Người dân ẩn danh'}</span>
                          <span className={badge.cls}>{badge.label}</span>
                        </div>
                        <p className="text-xs text-stone-500 mt-1 flex items-center gap-1">
                          <MapPinIcon className="h-3.5 w-3.5 text-stone-400" />
                          {r.dia_chi || `Tọa độ: ${r.lat?.toFixed(5)}, ${r.lon?.toFixed(5)}`}
                        </p>
                      </div>
                      <span className="text-xs text-stone-400">
                        {(r.thoi_gian || r.created_at) ? new Date(r.thoi_gian || r.created_at).toLocaleString('vi-VN') : 'Gần đây'}
                      </span>
                    </div>

                    <p className="text-stone-700 text-sm mt-3 leading-relaxed">
                      {r.noi_dung}
                    </p>

                    {r.ket_qua_xu_ly && (
                      <div className="mt-3 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900">
                        <span className="font-bold flex items-center gap-1 mb-1">
                          <CheckCircleIcon className="h-4 w-4 text-emerald-600" />
                          Kết quả xử lý từ cán bộ:
                        </span>
                        {r.ket_qua_xu_ly}
                      </div>
                    )}

                    {r.hinh_anh && r.hinh_anh.length > 0 && (
                      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                        {r.hinh_anh.map((imgUrl, idx) => (
                          <img
                            key={idx}
                            src={imgUrl}
                            alt="Hiện trường"
                            className="h-16 w-24 object-cover rounded-lg border border-stone-200"
                            onClick={() => window.open(imgUrl, '_blank')}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}

              {!filteredReports.length && (
                <div className="card text-center py-12 text-stone-400">
                  <ChatBubbleBottomCenterTextIcon className="h-12 w-12 mx-auto text-stone-300 mb-2" />
                  <p className="text-base font-semibold">Chưa có phản ánh nào thuộc mục này</p>
                  <p className="text-xs mt-1">Các phản ánh mới từ cộng đồng sẽ hiển thị tại đây.</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default CitizenPortal
