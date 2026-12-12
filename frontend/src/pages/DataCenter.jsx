import React, { useEffect, useMemo, useRef, useState } from 'react'
import api from '../api/client'
import { toast } from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import {
  CircleStackIcon, PlusIcon, PencilSquareIcon, TrashIcon,
  MapPinIcon, BuildingOfficeIcon, MagnifyingGlassIcon,
  ArrowPathIcon, CheckCircleIcon, PauseCircleIcon,
  XMarkIcon, FunnelIcon, ExclamationTriangleIcon
} from '@heroicons/react/24/outline'

// ===== Autocomplete Input Component =====
const AutocompleteInput = ({
  value, onChange, suggestions = [], placeholder = '', className = '',
  maxSuggestions = 3, leftIcon = null, required = false
}) => {
  const [open, setOpen] = useState(false)
  const [focused, setFocused] = useState(false)
  const ref = useRef(null)

  const filtered = useMemo(() => {
    if (!value || value.length < 1) return suggestions.slice(0, maxSuggestions)
    const kw = value.toLowerCase()
    return suggestions
      .filter((s) => s.toLowerCase().includes(kw) && s.toLowerCase() !== kw)
      .slice(0, maxSuggestions)
  }, [value, suggestions, maxSuggestions])

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const showDropdown = open && focused && filtered.length > 0

  return (
    <div ref={ref} className="relative w-full">
      {leftIcon && (
        <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none z-10">{leftIcon}</div>
      )}
      <input
        className={className}
        placeholder={placeholder}
        value={value}
        onChange={(e) => { onChange(e.target.value); setOpen(true) }}
        onFocus={() => { setFocused(true); setOpen(true) }}
        onBlur={() => setTimeout(() => setFocused(false), 150)}
        autoComplete="off"
        required={required}
      />
      {showDropdown && (
        <ul className="absolute z-50 left-0 right-0 top-full mt-1 bg-white border border-stone-200 rounded-xl shadow-xl max-h-52 overflow-y-auto">
          {filtered.map((s, i) => (
            <li
              key={i}
              onMouseDown={() => { onChange(s); setOpen(false) }}
              className={`px-3 py-2 text-sm cursor-pointer hover:bg-sky-50 hover:text-sky-800 flex items-center gap-2 transition-colors ${i < filtered.length - 1 ? 'border-b border-stone-100' : ''}`}
            >
              <MagnifyingGlassIcon className="h-3 w-3 text-stone-400 flex-shrink-0" />
              <span className="truncate">{s}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

const emptyCoSo = {
  ten_co_so: '', ma_so_thue: '', loai_hinh_sx: '', giay_phep: '',
  cong_nghe_xu_ly: '', dia_chi: '', quan_huyen_id: '', trang_thai: 'hoat_dong'
}

const emptyDiem = {
  ten_diem_xa: '', ma_co_so: '', luu_luong_thiet_ke: '',
  luu_luong_tiep_nhan: '', nguon_tiep_nhan: '',
  qcvn_ap_dung: 'QCVN_40:2011', lon: '106.6297', lat: '10.8231',
  trang_thai: 'hoat_dong'
}

const coSoFieldMeta = [
  { key: 'ten_co_so', label: 'Tên cơ sở', required: true, placeholder: 'VD: Công ty TNHH...' },
  { key: 'ma_so_thue', label: 'Mã số thuế', required: true, placeholder: 'VD: 0301234567' },
  { key: 'loai_hinh_sx', label: 'Loại hình SX', required: true, placeholder: 'Chọn hoặc nhập loại hình...' },
  { key: 'giay_phep', label: 'Số giấy phép', required: true, placeholder: 'VD: GP-2024/TNMT-HCM-01' },
  { key: 'cong_nghe_xu_ly', label: 'Công nghệ xử lý', required: false, placeholder: 'Chọn hoặc nhập công nghệ...' },
  { key: 'dia_chi', label: 'Địa chỉ', required: true, placeholder: 'Số nhà, đường, phường/xã, quận/huyện...' },
]

const defaultFieldSuggestions = {
  ten_co_so: [
    'Công ty TNHH ',
    'Nhà máy Chế biến ',
    'Xí nghiệp Dệt nhuộm ',
    'Khu công nghiệp ',
    'Bệnh viện ',
    'Trường Đại học ',
  ],
  ma_so_thue: [
    '0301234567',
    '0312345678',
    '0309876543',
    '0314567890',
    '0305556667',
  ],
  loai_hinh_sx: [
    'Dệt nhuộm vải công nghiệp',
    'Chế biến thực phẩm & Đồ uống',
    'Chế biến thủy hải sản',
    'Gia công kim loại & Xi mạ',
    'Hóa chất & Sơn công nghiệp',
    'Sản xuất giấy & Bao bì carton',
    'Thuộc da & Cao su',
    'Y tế / Bệnh viện',
    'Trường học / Cơ sở giáo dục',
    'Khu công nghiệp (KCN)',
    'Nước thải sinh hoạt & Thương mại',
  ],
  giay_phep: [
    'GP-2024/BTNMT-HCM-01',
    'GP-2024/TNMT-HCM-02',
    'GPMT-2025/UBND-01',
    'GP-2023/STNMT-15',
    'GP-2022/BTNMT-09',
  ],
  cong_nghe_xu_ly: [
    'XLNT sinh học hiếu khí (Aerotank)',
    'Công nghệ MBR màng lọc siêu mịn vi sinh',
    'Hóa lý kết hợp sinh học (UASB + MBBR)',
    'Keo tụ tạo bông, tuyển nổi DAF và than hoạt tính',
    'Oxy hóa nâng cao Fenton và lọc than hoạt tính',
    'XLNT cơ học + sinh học',
  ],
  dia_chi: [
    'KCN Tân Bình, Quận Tân Phú, TP.HCM',
    'KCN Hiệp Phước, Huyện Nhà Bè, TP.HCM',
    'KCX Tân Thuận, Quận 7, TP.HCM',
    'Đường Tô Ký, Quận 12, TP.HCM',
    'Quận Gò Vấp, TP.HCM',
    'TP. Thủ Đức, TP.HCM',
  ],
}

const districtCenters = {
  'Quận 1': { lon: '106.7009', lat: '10.7757' },
  'Quận 3': { lon: '106.6844', lat: '10.7844' },
  'Quận 4': { lon: '106.7052', lat: '10.7578' },
  'Quận 5': { lon: '106.6634', lat: '10.7540' },
  'Quận 6': { lon: '106.6352', lat: '10.7481' },
  'Quận 7': { lon: '106.7219', lat: '10.7340' },
  'Quận 8': { lon: '106.6283', lat: '10.7241' },
  'Quận 10': { lon: '106.6675', lat: '10.7746' },
  'Quận 11': { lon: '106.6500', lat: '10.7628' },
  'Quận 12': { lon: '106.6544', lat: '10.8671' },
  'Quận Gò Vấp': { lon: '106.6652', lat: '10.8387' },
  'Quận Bình Thạnh': { lon: '106.7091', lat: '10.8106' },
  'Quận Tân Bình': { lon: '106.6525', lat: '10.8015' },
  'Quận Tân Phú': { lon: '106.6281', lat: '10.7901' },
  'Quận Phú Nhuận': { lon: '106.6800', lat: '10.7992' },
  'Quận Bình Tân': { lon: '106.6033', lat: '10.7652' },
  'TP. Thủ Đức': { lon: '106.7537', lat: '10.8494' },
  'Huyện Bình Chánh': { lon: '106.5670', lat: '10.6874' },
  'Huyện Củ Chi': { lon: '106.4954', lat: '10.9733' },
  'Huyện Hóc Môn': { lon: '106.5922', lat: '10.8862' },
  'Huyện Nhà Bè': { lon: '106.7273', lat: '10.6952' },
  'Huyện Cần Giờ': { lon: '106.9547', lat: '10.4112' },
}

const emptyDiemKem = {
  ten_diem_xa: '',
  qcvn_ap_dung: 'QCVN_40:2011',
  nguon_tiep_nhan: '',
  luu_luong_thiet_ke: '100',
  lon: '106.6297',
  lat: '10.8231',
}

const PaginationBar = ({ page, setPage, pageSize, setPageSize, total }) => {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  if (total === 0) return null
  const start = (page - 1) * pageSize + 1
  const end = Math.min(total, page * pageSize)

  return (
    <div className="px-6 py-3 border-t border-stone-100 bg-stone-50/50 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-600">
      <div className="flex items-center gap-2">
        <span>
          Hiển thị <b>{start}–{end}</b> / <b>{total}</b> mục
        </span>
        <select
          value={pageSize}
          onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1) }}
          className="input-field !py-1 !px-2 !text-xs !w-auto bg-white"
        >
          <option value={10}>10 / trang</option>
          <option value={20}>20 / trang</option>
          <option value={50}>50 / trang</option>
        </select>
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setPage(1)}
          disabled={page <= 1}
          className="px-2.5 py-1 rounded-lg border border-stone-200 bg-white hover:bg-stone-100 disabled:opacity-40"
        >
          «
        </button>
        <button
          type="button"
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page <= 1}
          className="px-2.5 py-1 rounded-lg border border-stone-200 bg-white hover:bg-stone-100 disabled:opacity-40"
        >
          Trước
        </button>
        <span className="px-2 font-semibold text-stone-800">
          Trang {page} / {totalPages}
        </span>
        <button
          type="button"
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={page >= totalPages}
          className="px-2.5 py-1 rounded-lg border border-stone-200 bg-white hover:bg-stone-100 disabled:opacity-40"
        >
          Sau
        </button>
        <button
          type="button"
          onClick={() => setPage(totalPages)}
          disabled={page >= totalPages}
          className="px-2.5 py-1 rounded-lg border border-stone-200 bg-white hover:bg-stone-100 disabled:opacity-40"
        >
          »
        </button>
      </div>
    </div>
  )
}

const DataCenter = () => {
  const { isStaff, isAdmin } = useAuth()
  const canManage = isStaff || isAdmin // Cả Admin và Cán bộ kiểm tra đều quản lý được

  const [tab, setTab] = useState('coso')
  const [coSo, setCoSo]   = useState([])
  const [diem, setDiem]   = useState([])
  const [quanHuyen, setQuanHuyen] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterTrangThai, setFilterTrangThai] = useState('ALL')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  // Form thêm mới
  const [formC, setFormC] = useState(emptyCoSo)
  const [taoDiemKem, setTaoDiemKem] = useState(true)
  const [diemKem, setDiemKem] = useState(emptyDiemKem)
  const [formD, setFormD] = useState(emptyDiem)
  const [useCustomCoordsD, setUseCustomCoordsD] = useState(false)
  const [showFormC, setShowFormC] = useState(false)
  const [showFormD, setShowFormD] = useState(false)
  const [savingC, setSavingC] = useState(false)
  const [savingD, setSavingD] = useState(false)

  // Form chỉnh sửa (Modal)
  const [editingCoSo, setEditingCoSo] = useState(null)
  const [editingDiem, setEditingDiem] = useState(null)
  const [updating, setUpdating] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const [a, b, qh] = await Promise.all([
        api.get('/api/co-so-xa-thai'),
        api.get('/api/diem-xa-thai'),
        api.get('/api/quan-huyen'),
      ])
      const sortNewest = (arr) => [...(arr || [])].sort((x, y) => {
        const tx = x.created_at ? new Date(x.created_at).getTime() : 0
        const ty = y.created_at ? new Date(y.created_at).getTime() : 0
        if (ty !== tx) return ty - tx
        return (y.id || 0) - (x.id || 0)
      })
      setCoSo(sortNewest(a.data))
      setDiem(sortNewest(b.data))
      setQuanHuyen(qh.data || [])
    } catch {
      toast.error('Không tải được dữ liệu')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  // Thêm mới cơ sở
  const taoCoSo = async (e) => {
    e.preventDefault()
    const missing = coSoFieldMeta
      .filter((f) => f.required && !(formC[f.key] || '').trim())
      .map((f) => f.label)
    if (!formC.quan_huyen_id) missing.push('Quận/Huyện')
    if (missing.length > 0) {
      toast.error(`Vui lòng nhập đầy đủ các trường bắt buộc: ${missing.join(', ')}`)
      return
    }

    setSavingC(true)
    try {
      const qhObj = quanHuyen.find((q) => String(q.id) === String(formC.quan_huyen_id))
      const fallbackCenter = qhObj && districtCenters[qhObj.ten_quan] ? districtCenters[qhObj.ten_quan] : null
      const coSoLon = taoDiemKem && diemKem.lon ? Number(diemKem.lon) : (fallbackCenter ? Number(fallbackCenter.lon) : null)
      const coSoLat = taoDiemKem && diemKem.lat ? Number(diemKem.lat) : (fallbackCenter ? Number(fallbackCenter.lat) : null)

      const { data: createdCoSo } = await api.post('/api/co-so-xa-thai', {
        ...formC,
        ten_co_so: formC.ten_co_so.trim(),
        ma_so_thue: formC.ma_so_thue.trim(),
        loai_hinh_sx: formC.loai_hinh_sx.trim(),
        giay_phep: formC.giay_phep.trim(),
        cong_nghe_xu_ly: (formC.cong_nghe_xu_ly || '').trim(),
        dia_chi: formC.dia_chi.trim(),
        quan_huyen_id: Number(formC.quan_huyen_id),
        lon: coSoLon,
        lat: coSoLat,
      })

      if (taoDiemKem && createdCoSo?.id) {
        try {
          await api.post('/api/diem-xa-thai', {
            ma_co_so: createdCoSo.id,
            ten_diem_xa: (diemKem.ten_diem_xa || '').trim() || `Cống xả - ${formC.ten_co_so.trim()}`,
            qcvn_ap_dung: diemKem.qcvn_ap_dung || 'QCVN_40:2011',
            nguon_tiep_nhan: (diemKem.nguon_tiep_nhan || '').trim() || 'Hệ thống thoát nước khu vực',
            luu_luong_thiet_ke: Number(diemKem.luu_luong_thiet_ke) || 100,
            luu_luong_tiep_nhan: 10,
            lon: Number(diemKem.lon),
            lat: Number(diemKem.lat),
            trang_thai: formC.trang_thai || 'hoat_dong',
          })
          toast.success('Đã thêm cơ sở và điểm xả lên Bản đồ GIS!')
        } catch (errDiem) {
          const dDetail = errDiem?.response?.data?.detail
          const dMsg = Array.isArray(dDetail) ? dDetail.map((d) => d.msg).join('; ') : (dDetail || 'lỗi không xác định')
          toast.error(`Đã thêm cơ sở, nhưng chưa tạo được điểm xả kèm theo: ${dMsg}`)
        }
      } else {
        toast.success('Đã thêm cơ sở xả thải thành công')
      }

      setFormC(emptyCoSo)
      setDiemKem(emptyDiemKem)
      setShowFormC(false)
      setPage(1)
      load()
    } catch (err) {
      const detail = err?.response?.data?.detail
      const msg = Array.isArray(detail)
        ? detail.map((d) => d.msg).join('; ')
        : (detail || 'Không thêm được cơ sở')
      toast.error(msg)
    } finally {
      setSavingC(false)
    }
  }

  // Thêm mới điểm xả
  const taoDiem = async (e) => {
    e.preventDefault()
    if (!(formD.ten_diem_xa || '').trim()) {
      toast.error('Vui lòng nhập Tên điểm xả')
      return
    }
    const lonVal = Number(formD.lon)
    const latVal = Number(formD.lat)
    if (Number.isNaN(lonVal) || lonVal < 106.2 || lonVal > 107.2) {
      toast.error('Kinh độ (Longitude) TP.HCM phải nằm trong khoảng 106.2 đến 107.2')
      return
    }
    if (Number.isNaN(latVal) || latVal < 10.2 || latVal > 11.3) {
      toast.error('Vĩ độ (Latitude) TP.HCM phải nằm trong khoảng 10.2 đến 11.3')
      return
    }

    setSavingD(true)
    try {
      await api.post('/api/diem-xa-thai', {
        ...formD,
        ten_diem_xa: formD.ten_diem_xa.trim(),
        ma_co_so: formD.ma_co_so ? Number(formD.ma_co_so) : null,
        luu_luong_thiet_ke:  Number(formD.luu_luong_thiet_ke) || 0,
        luu_luong_tiep_nhan: Number(formD.luu_luong_tiep_nhan) || 0,
        lon: lonVal,
        lat: latVal,
      })
      toast.success('Đã thêm điểm xả thải thành công')
      setFormD(emptyDiem)
      setShowFormD(false)
      setPage(1)
      load()
    } catch (err) {
      const detail = err?.response?.data?.detail
      const msg = Array.isArray(detail)
        ? detail.map((d) => d.msg).join('; ')
        : (detail || 'Không thêm được điểm xả')
      toast.error(msg)
    } finally {
      setSavingD(false)
    }
  }

  // Cập nhật cơ sở (Edit)
  const capNhatCoSo = async (e) => {
    e.preventDefault()
    if (!editingCoSo) return
    setUpdating(true)
    try {
      await api.put(`/api/co-so-xa-thai/${editingCoSo.id}`, {
        ten_co_so: editingCoSo.ten_co_so,
        ma_so_thue: editingCoSo.ma_so_thue,
        loai_hinh_sx: editingCoSo.loai_hinh_sx,
        giay_phep: editingCoSo.giay_phep,
        cong_nghe_xu_ly: editingCoSo.cong_nghe_xu_ly,
        dia_chi: editingCoSo.dia_chi,
        quan_huyen_id: editingCoSo.quan_huyen_id ? Number(editingCoSo.quan_huyen_id) : null,
        trang_thai: editingCoSo.trang_thai || 'hoat_dong',
        lon: editingCoSo.lon !== '' && editingCoSo.lon != null ? Number(editingCoSo.lon) : undefined,
        lat: editingCoSo.lat !== '' && editingCoSo.lat != null ? Number(editingCoSo.lat) : undefined,
      })
      toast.success('Cập nhật cơ sở thành công')
      setEditingCoSo(null)
      load()
    } catch (err) {
      const detail = err?.response?.data?.detail
      toast.error(typeof detail === 'string' ? detail : 'Không thể cập nhật cơ sở')
    } finally {
      setUpdating(false)
    }
  }

  // Cập nhật điểm xả (Edit)
  const capNhatDiem = async (e) => {
    e.preventDefault()
    if (!editingDiem) return
    setUpdating(true)
    try {
      await api.put(`/api/diem-xa-thai/${editingDiem.id}`, {
        ten_diem_xa: editingDiem.ten_diem_xa,
        ma_co_so: editingDiem.ma_co_so ? Number(editingDiem.ma_co_so) : null,
        qcvn_ap_dung: editingDiem.qcvn_ap_dung,
        luu_luong_thiet_ke: Number(editingDiem.luu_luong_thiet_ke) || 0,
        luu_luong_tiep_nhan: Number(editingDiem.luu_luong_tiep_nhan) || 0,
        nguon_tiep_nhan: editingDiem.nguon_tiep_nhan,
        trang_thai: editingDiem.trang_thai || 'hoat_dong',
        lon: editingDiem.lon ? Number(editingDiem.lon) : undefined,
        lat: editingDiem.lat ? Number(editingDiem.lat) : undefined,
      })
      toast.success('Cập nhật điểm xả thành công')
      setEditingDiem(null)
      load()
    } catch {
      toast.error('Không thể cập nhật điểm xả')
    } finally {
      setUpdating(false)
    }
  }

  // Khôi phục / Đổi trạng thái nhanh (Restore / Toggle Status)
  const doiTrangThai = async (type, id, trangThaiMoi, ten) => {
    const hanhDong = trangThaiMoi === 'hoat_dong' ? 'khôi phục hoạt động' : 'tạm dừng'
    try {
      const endpoint = type === 'c' 
        ? `/api/co-so-xa-thai/${id}/trang-thai?trang_thai=${trangThaiMoi}`
        : `/api/diem-xa-thai/${id}/trang-thai?trang_thai=${trangThaiMoi}`
      await api.patch(endpoint)
      toast.success(`Đã ${hanhDong} cho ${ten || 'mục'}`)
      load()
    } catch {
      // Fallback sang PUT nếu patch gặp vấn đề
      try {
        if (type === 'c') {
          const item = coSo.find(x => x.id === id)
          await api.put(`/api/co-so-xa-thai/${id}`, { ...item, trang_thai: trangThaiMoi })
        } else {
          const item = diem.find(x => x.id === id)
          await api.put(`/api/diem-xa-thai/${id}`, { ...item, trang_thai: trangThaiMoi })
        }
        toast.success(`Đã ${hanhDong} thành công`)
        load()
      } catch {
        toast.error(`Không thể ${hanhDong}`)
      }
    }
  }

  // Xóa mục
  const xoa = async (type, id, ten) => {
    const loaiText = type === 'c' ? 'cơ sở xả thải' : 'điểm xả thải'
    const xacNhan = window.confirm(
      `CẢNH BÁO: Bạn có chắc chắn muốn XÓA VĨNH VIỄN ${loaiText} "${ten || '#' + id}"?\n\n` +
      `- Nếu cơ sở đang có các điểm xả và dữ liệu quan trắc, tất cả dữ liệu liên quan sẽ bị xóa sạch.\n` +
      `- Nếu chỉ muốn ngưng giám sát, bạn nên chọn nút "Tạm dừng" thay vì xóa.\n\n` +
      `Bấm OK để XÓA VĨNH VIỄN, hoặc Cancel để hủy.`
    )
    if (!xacNhan) return

    try {
      await api.delete(type === 'c' ? `/api/co-so-xa-thai/${id}` : `/api/diem-xa-thai/${id}`)
      toast.success(`Đã xóa ${loaiText} thành công`)
      load()
    } catch (err) {
      const detail = err?.response?.data?.detail || ''
      toast.error(`Không thể xóa ${loaiText}: ${detail || 'Có lỗi xảy ra hoặc dữ liệu bị khóa'}`)
    }
  }

  const qcvnBadge = (q) => ({
    'QCVN_40:2011': 'chip-blue',
    'QCVN_14:2008': 'chip-green',
  }[q] || 'chip-brown')

  const trangThaiBadge = (tt) => {
    if (tt === 'hoat_dong') {
      return <span className="chip chip-green">Hoạt động</span>
    }
    if (tt === 'tam_dung') {
      return <span className="chip chip-yellow">Tạm dừng</span>
    }
    if (tt === 'dinh_chi') {
      return <span className="chip chip-red">Đình chỉ</span>
    }
    if (tt === 'dong_cua') {
      return <span className="chip bg-stone-100 text-stone-700 ring-1 ring-stone-300 font-semibold">Đã đóng cửa</span>
    }
    if (tt === 'canh_bao') {
      return <span className="chip chip-yellow">Cảnh báo</span>
    }
    return <span className="chip chip-green">Hoạt động</span>
  }

  // Lọc dữ liệu
  // Gợi ý theo từng trường nhập khi thêm mới cơ sở
  const fieldSuggestions = useMemo(() => {
    const mergeUnique = (defaults, dbValues) => [...new Set([...defaults, ...dbValues.filter(Boolean)])]
    return {
      ten_co_so: defaultFieldSuggestions.ten_co_so,
      ma_so_thue: defaultFieldSuggestions.ma_so_thue,
      loai_hinh_sx: mergeUnique(defaultFieldSuggestions.loai_hinh_sx, coSo.map((c) => c.loai_hinh_sx)),
      giay_phep: defaultFieldSuggestions.giay_phep,
      cong_nghe_xu_ly: mergeUnique(defaultFieldSuggestions.cong_nghe_xu_ly, coSo.map((c) => c.cong_nghe_xu_ly)),
      dia_chi: mergeUnique(defaultFieldSuggestions.dia_chi, coSo.map((c) => c.dia_chi)),
    }
  }, [coSo])

  // Gợi ý autocomplete từ dữ liệu đã load
  const suggestCoSo = useMemo(() => {
    const vals = new Set()
    coSo.forEach((c) => {
      if (c.ten_co_so) vals.add(c.ten_co_so)
      if (c.ma_so_thue) vals.add(c.ma_so_thue)
      if (c.loai_hinh_sx) vals.add(c.loai_hinh_sx)
    })
    return [...vals]
  }, [coSo])

  const suggestDiem = useMemo(() => {
    const vals = new Set()
    diem.forEach((d) => {
      if (d.ten_diem_xa) vals.add(d.ten_diem_xa)
      if (d.nguon_tiep_nhan) vals.add(d.nguon_tiep_nhan)
    })
    return [...vals]
  }, [diem])

  const checkTrangThaiMatch = (itemTrangThai) => {
    const tt = itemTrangThai || 'hoat_dong'
    if (filterTrangThai === 'ALL') return true
    if (filterTrangThai === 'PAUSED_ALL') {
      return ['tam_dung', 'dinh_chi', 'dong_cua'].includes(tt)
    }
    if (filterTrangThai === 'dinh_chi') {
      return tt === 'dinh_chi'
    }
    if (filterTrangThai === 'dong_cua') {
      return tt === 'dong_cua'
    }
    if (filterTrangThai === 'hoat_dong') {
      return tt === 'hoat_dong'
    }
    return tt === filterTrangThai
  }

  const filteredCoSo = coSo.filter(c => {
    const matchSearch = !search || `${c.ten_co_so} ${c.ma_so_thue} ${c.loai_hinh_sx} ${c.dia_chi}`.toLowerCase().includes(search.toLowerCase())
    const matchStatus = checkTrangThaiMatch(c.trang_thai)
    return matchSearch && matchStatus
  })

  const filteredDiem = diem.filter(d => {
    const matchSearch = !search || `${d.ten_diem_xa} ${d.nguon_tiep_nhan} ${d.qcvn_ap_dung}`.toLowerCase().includes(search.toLowerCase())
    const matchStatus = checkTrangThaiMatch(d.trang_thai)
    return matchSearch && matchStatus
  })

  useEffect(() => {
    setPage(1)
  }, [tab, search, filterTrangThai])

  const paginatedCoSo = useMemo(() => {
    const start = (page - 1) * pageSize
    return filteredCoSo.slice(start, start + pageSize)
  }, [filteredCoSo, page, pageSize])

  const paginatedDiem = useMemo(() => {
    const start = (page - 1) * pageSize
    return filteredDiem.slice(start, start + pageSize)
  }, [filteredDiem, page, pageSize])

  return (
    <div className="space-y-6 animate-fade-in pb-12">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="section-title flex items-center gap-2">
            <CircleStackIcon className="h-7 w-7 text-sky-700" />
            Trung tâm dữ liệu
          </h1>
          <p className="section-subtitle">
            Quản lý hồ sơ cơ sở xả thải và điểm xả — Hỗ trợ Thêm, Sửa, Xóa và Khôi phục (Restore)
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={load} className="btn-secondary btn-sm" title="Tải lại danh sách">
            <ArrowPathIcon className="h-4 w-4" /> Làm mới
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {[
            { id: 'coso', label: `Cơ sở (${coSo.length})`, icon: BuildingOfficeIcon },
            { id: 'diem', label: `Điểm xả (${diem.length})`, icon: MapPinIcon },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => { setTab(t.id); setSearch('') }}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all ${
                tab === t.id
                  ? 'bg-sky-600 text-white shadow-md shadow-sky-600/25'
                  : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'
              }`}
            >
              <t.icon className="h-4 w-4" />
              {t.label}
            </button>
          ))}
        </div>

        {/* Lọc trạng thái */}
        <div className="flex items-center gap-2">
          <FunnelIcon className="h-4 w-4 text-stone-400" />
          <span className="text-xs font-semibold text-stone-500 uppercase">Trạng thái:</span>
          <select 
            value={filterTrangThai} 
            onChange={(e) => setFilterTrangThai(e.target.value)}
            className="input-field !py-1.5 !px-3 !text-xs !w-auto bg-white font-medium"
          >
            <option value="ALL">Tất cả hồ sơ</option>
            <option value="hoat_dong">🟢 Đang hoạt động</option>
            <option value="canh_bao">🟡 Cảnh báo giám sát</option>
            <option value="tam_dung">⏸️ Tạm dừng</option>
            <option value="dinh_chi">🔴 Đình chỉ / Ngừng hoạt động</option>
            <option value="dong_cua">⚫ Đã đóng cửa vĩnh viễn</option>
            <option value="PAUSED_ALL">⚠️ Tạm dừng, Đình chỉ & Đóng cửa</option>
          </select>
        </div>
      </div>

      {/* Search + Add button */}
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <AutocompleteInput
            value={search}
            onChange={setSearch}
            suggestions={tab === 'coso' ? suggestCoSo : suggestDiem}
            placeholder={tab === 'coso' ? 'Tìm theo tên cơ sở, MST, địa chỉ...' : 'Tìm theo tên điểm xả, nguồn tiếp nhận...'}
            className="input-field !pl-9"
            maxSuggestions={3}
            leftIcon={<MagnifyingGlassIcon className="h-4 w-4 text-stone-400" />}
          />
        </div>

        {canManage && (
          <div className="flex gap-2">
            {tab === 'coso' ? (
              <button onClick={() => setShowFormC(!showFormC)} className="btn-success">
                <PlusIcon className="h-4 w-4" />
                Thêm cơ sở
              </button>
            ) : (
              <button onClick={() => setShowFormD(!showFormD)} className="btn-success">
                <PlusIcon className="h-4 w-4" />
                Thêm điểm xả
              </button>
            )}
          </div>
        )}
      </div>

      {/* ===== TAB CƠ SỞ XẢ THẢI ===== */}
      {tab === 'coso' && (
        <>
          {/* Form Thêm cơ sở */}
          {showFormC && (
            <form onSubmit={taoCoSo} className="card border-2 border-dashed border-emerald-300 bg-emerald-50/50 animate-slide-up">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-emerald-900 flex items-center gap-2 text-base">
                  <PlusIcon className="h-5 w-5" /> Thêm cơ sở xả thải mới
                </h2>
                <button type="button" onClick={() => setShowFormC(false)} className="text-stone-400 hover:text-stone-600">
                  <XMarkIcon className="h-5 w-5" />
                </button>
              </div>
              <div className="grid md:grid-cols-3 gap-3">
                {coSoFieldMeta.map(({ key, label, required, placeholder }) => (
                  <div key={key} className="input-group">
                    <label className="label-field">
                      {label} {required && <span className="text-red-500">*</span>}
                    </label>
                    <AutocompleteInput
                      value={formC[key]}
                      onChange={(val) => setFormC({ ...formC, [key]: val })}
                      suggestions={fieldSuggestions[key] || []}
                      placeholder={placeholder}
                      className="input-field !text-sm"
                      maxSuggestions={8}
                      required={required}
                    />
                  </div>
                ))}
                <div className="input-group">
                  <label className="label-field">
                    Quận/Huyện <span className="text-red-500">*</span>
                  </label>
                  <select
                    className="input-field !text-sm"
                    value={formC.quan_huyen_id}
                    onChange={(e) => {
                      const val = e.target.value
                      setFormC({ ...formC, quan_huyen_id: val })
                      const qhObj = quanHuyen.find((q) => String(q.id) === String(val))
                      if (qhObj && districtCenters[qhObj.ten_quan]) {
                        setDiemKem((prev) => ({
                          ...prev,
                          lon: districtCenters[qhObj.ten_quan].lon,
                          lat: districtCenters[qhObj.ten_quan].lat,
                        }))
                      }
                    }}
                    required
                  >
                    <option value="">— Chọn Quận/Huyện (ID) —</option>
                    {quanHuyen.map((q) => (
                      <option key={q.id} value={q.id}>
                        {q.ten_quan} (ID: {q.id})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="input-group">
                  <label className="label-field">Trạng thái ban đầu</label>
                  <select 
                    className="input-field !text-sm"
                    value={formC.trang_thai}
                    onChange={(e) => setFormC({ ...formC, trang_thai: e.target.value })}
                  >
                    <option value="hoat_dong">🟢 Hoạt động</option>
                    <option value="canh_bao">🟡 Cảnh báo</option>
                    <option value="tam_dung">⏸️ Tạm dừng</option>
                    <option value="dinh_chi">🔴 Đình chỉ / Ngừng HĐ</option>
                    <option value="dong_cua">⚫ Đã đóng cửa</option>
                  </select>
                </div>
              </div>

              {/* Tùy chọn tạo kèm điểm xả trên Bản đồ GIS */}
              <div className="mt-4 pt-3 border-t border-emerald-200/80 space-y-3">
                <label className="flex items-center gap-2 cursor-pointer text-sm font-semibold text-emerald-900">
                  <input
                    type="checkbox"
                    checked={taoDiemKem}
                    onChange={(e) => setTaoDiemKem(e.target.checked)}
                    className="h-4 w-4 rounded border-emerald-400 text-emerald-600 focus:ring-emerald-500"
                  />
                  Tạo kèm Điểm xả thải đầu tiên để hiển thị ngay trên Bản đồ GIS
                </label>

                {taoDiemKem && (
                  <div className="grid md:grid-cols-3 gap-3 bg-white/80 p-3 rounded-xl border border-emerald-200">
                    <div className="input-group">
                      <label className="label-field">Tên điểm xả trên bản đồ</label>
                      <input
                        className="input-field !text-sm"
                        placeholder={formC.ten_co_so ? `Cống xả - ${formC.ten_co_so}` : 'VD: Cống xả D1'}
                        value={diemKem.ten_diem_xa}
                        onChange={(e) => setDiemKem({ ...diemKem, ten_diem_xa: e.target.value })}
                      />
                    </div>
                    <div className="input-group">
                      <label className="label-field">QCVN áp dụng</label>
                      <select
                        className="input-field !text-sm"
                        value={diemKem.qcvn_ap_dung}
                        onChange={(e) => setDiemKem({ ...diemKem, qcvn_ap_dung: e.target.value })}
                      >
                        <option value="QCVN_40:2011">QCVN 40:2011 (Công nghiệp)</option>
                        <option value="QCVN_14:2008">QCVN 14:2008 (Sinh hoạt)</option>
                      </select>
                    </div>
                    <div className="input-group">
                      <label className="label-field">Nguồn tiếp nhận</label>
                      <AutocompleteInput
                        value={diemKem.nguon_tiep_nhan}
                        onChange={(val) => setDiemKem({ ...diemKem, nguon_tiep_nhan: val })}
                        suggestions={['Sông Sài Gòn', 'Kênh Tham Lương', 'Kênh Nhiêu Lộc - Thị Nghè', 'Kênh Tàu Hủ - Bến Nghé', 'Sông Nhà Bè', 'Rạch Chiếc']}
                        placeholder="VD: Kênh Tham Lương"
                        className="input-field !text-sm"
                        maxSuggestions={6}
                      />
                    </div>
                    <div className="input-group">
                      <label className="label-field">Lưu lượng TK (m³/ngày)</label>
                      <input
                        type="number"
                        min="0"
                        className="input-field !text-sm"
                        value={diemKem.luu_luong_thiet_ke}
                        onChange={(e) => setDiemKem({ ...diemKem, luu_luong_thiet_ke: e.target.value })}
                      />
                    </div>
                    <div className="input-group">
                      <label className="label-field">Kinh độ (Longitude) *</label>
                      <input
                        type="number"
                        step="0.0001"
                        className="input-field !text-sm"
                        value={diemKem.lon}
                        onChange={(e) => setDiemKem({ ...diemKem, lon: e.target.value })}
                        required={taoDiemKem}
                      />
                    </div>
                    <div className="input-group">
                      <label className="label-field">Vĩ độ (Latitude) *</label>
                      <input
                        type="number"
                        step="0.0001"
                        className="input-field !text-sm"
                        value={diemKem.lat}
                        onChange={(e) => setDiemKem({ ...diemKem, lat: e.target.value })}
                        required={taoDiemKem}
                      />
                    </div>
                  </div>
                )}
              </div>
              <div className="mt-4 flex gap-3">
                <button type="submit" disabled={savingC} className="btn-success">
                  {savingC ? 'Đang lưu...' : 'Lưu cơ sở'}
                </button>
                <button type="button" className="btn-secondary" onClick={() => { setShowFormC(false); setFormC(emptyCoSo) }}>
                  Hủy
                </button>
              </div>
            </form>
          )}

          {/* Table Cơ sở */}
          <div className="card !p-0 overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between bg-stone-50/50">
              <p className="font-semibold text-stone-800">
                Danh sách cơ sở ({filteredCoSo.length})
                {filterTrangThai !== 'ALL' && <span className="text-xs font-normal text-stone-500 ml-2">(Đang lọc)</span>}
              </p>
            </div>
            {loading ? (
              <div className="text-center py-12 text-stone-400">Đang tải dữ liệu...</div>
            ) : (
              <>
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th className="w-12">ID</th>
                      <th>Tên cơ sở</th>
                      <th>MST</th>
                      <th>Loại hình</th>
                      <th>Giấy phép</th>
                      <th>Địa chỉ</th>
                      <th>Trạng thái</th>
                      {canManage && <th className="text-right w-44">Thao tác</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedCoSo.map((c) => {
                      const isPaused = ['tam_dung', 'dinh_chi', 'dong_cua'].includes(c.trang_thai)
                      return (
                        <tr key={c.id} className={isPaused ? 'bg-amber-50/20' : ''}>
                          <td className="font-mono text-stone-500 text-xs">#{c.id}</td>
                          <td className="font-semibold text-stone-900 max-w-[200px] truncate" title={c.ten_co_so}>
                            {c.ten_co_so}
                          </td>
                          <td className="text-stone-600 font-mono text-xs">{c.ma_so_thue || '—'}</td>
                          <td>
                            {c.loai_hinh_sx ? (
                              <span className="chip chip-blue max-w-[130px] truncate" title={c.loai_hinh_sx}>
                                {c.loai_hinh_sx}
                              </span>
                            ) : '—'}
                          </td>
                          <td className="text-stone-600 text-xs">{c.giay_phep || '—'}</td>
                          <td className="text-stone-600 text-sm max-w-[180px] truncate" title={c.dia_chi}>
                            {c.dia_chi || '—'}
                          </td>
                          <td>{trangThaiBadge(c.trang_thai || 'hoat_dong')}</td>
                          
                          {canManage && (
                            <td className="text-right whitespace-nowrap">
                              <div className="flex items-center justify-end gap-1">
                                {/* Nút Khôi phục (Restore) khi đang tạm dừng/đóng cửa */}
                                {isPaused ? (
                                  <button
                                    onClick={() => doiTrangThai('c', c.id, 'hoat_dong', c.ten_co_so)}
                                    className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors border border-emerald-200"
                                    title="Khôi phục hoạt động cho cơ sở này"
                                  >
                                    <ArrowPathIcon className="h-3.5 w-3.5" />
                                    Khôi phục
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => doiTrangThai('c', c.id, 'tam_dung', c.ten_co_so)}
                                    className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                                    title="Tạm dừng hoạt động"
                                  >
                                    <PauseCircleIcon className="h-4 w-4" />
                                  </button>
                                )}

                                {/* Nút Sửa */}
                                <button
                                  onClick={() => setEditingCoSo({ ...c })}
                                  className="p-1.5 text-sky-600 hover:bg-sky-50 rounded-lg transition-colors"
                                  title="Chỉnh sửa thông tin cơ sở"
                                >
                                  <PencilSquareIcon className="h-4 w-4" />
                                </button>

                                {/* Nút Xóa */}
                                <button
                                  onClick={() => xoa('c', c.id, c.ten_co_so)}
                                  className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                  title="Xóa vĩnh viễn"
                                >
                                  <TrashIcon className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          )}
                        </tr>
                      )
                    })}
                    {!filteredCoSo.length && (
                      <tr>
                        <td colSpan={canManage ? 8 : 7} className="text-center py-10 text-stone-400">
                          {search ? 'Không tìm thấy kết quả phù hợp.' : 'Chưa có cơ sở nào trong danh mục.'}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <PaginationBar
                page={page}
                setPage={setPage}
                pageSize={pageSize}
                setPageSize={setPageSize}
                total={filteredCoSo.length}
              />
            </>
            )}
          </div>
        </>
      )}

      {/* ===== TAB ĐIỂM XẢ THẢI ===== */}
      {tab === 'diem' && (
        <>
          {/* Form Thêm điểm xả */}
          {showFormD && (
            <form onSubmit={taoDiem} className="card border-2 border-dashed border-sky-300 bg-sky-50/50 animate-slide-up">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-sky-900 flex items-center gap-2 text-base">
                  <PlusIcon className="h-5 w-5" /> Thêm điểm xả thải mới
                </h2>
                <button type="button" onClick={() => setShowFormD(false)} className="text-stone-400 hover:text-stone-600">
                  <XMarkIcon className="h-5 w-5" />
                </button>
              </div>
              <div className="grid md:grid-cols-3 gap-3">
                <div className="input-group">
                  <label className="label-field">Tên điểm xả <span className="text-red-500">*</span></label>
                  <input className="input-field !text-sm" placeholder="Ví dụ: Cống xả D1..." value={formD.ten_diem_xa}
                    onChange={(e) => setFormD({ ...formD, ten_diem_xa: e.target.value })} required />
                </div>
                <div className="input-group">
                  <label className="label-field">Cơ sở xả thải</label>
                  <select className="input-field !text-sm" value={formD.ma_co_so}
                    onChange={(e) => {
                      const val = e.target.value
                      const selectedCS = coSo.find((c) => String(c.id) === String(val))
                      if (selectedCS && selectedCS.lon != null && selectedCS.lat != null && !useCustomCoordsD) {
                        setFormD({ ...formD, ma_co_so: val, lon: String(selectedCS.lon), lat: String(selectedCS.lat) })
                      } else {
                        setFormD({ ...formD, ma_co_so: val })
                      }
                    }}>
                    <option value="">— Chọn cơ sở quản lý —</option>
                    {coSo.map((c) => <option key={c.id} value={c.id}>{c.ten_co_so}</option>)}
                  </select>
                </div>
                <div className="input-group">
                  <label className="label-field">QCVN áp dụng</label>
                  <select className="input-field !text-sm" value={formD.qcvn_ap_dung}
                    onChange={(e) => setFormD({ ...formD, qcvn_ap_dung: e.target.value })}>
                    <option value="QCVN_40:2011">QCVN 40:2011 (Nước thải công nghiệp)</option>
                    <option value="QCVN_14:2008">QCVN 14:2008 (Nước thải sinh hoạt)</option>
                  </select>
                </div>
                <div className="input-group">
                  <label className="label-field">Lưu lượng TK (m³/ngày)</label>
                  <input type="number" className="input-field !text-sm" placeholder="0" value={formD.luu_luong_thiet_ke}
                    onChange={(e) => setFormD({ ...formD, luu_luong_thiet_ke: e.target.value })} />
                </div>
                <div className="input-group">
                  <label className="label-field">Q nguồn tiếp nhận (m³/s)</label>
                  <input type="number" step="0.01" className="input-field !text-sm" placeholder="m³/s" value={formD.luu_luong_tiep_nhan}
                    onChange={(e) => setFormD({ ...formD, luu_luong_tiep_nhan: e.target.value })} />
                </div>
                <div className="input-group">
                  <label className="label-field">Nguồn tiếp nhận</label>
                  <input className="input-field !text-sm" placeholder="Sông Sài Gòn, kênh..." value={formD.nguon_tiep_nhan}
                    onChange={(e) => setFormD({ ...formD, nguon_tiep_nhan: e.target.value })} />
                </div>
                <div className="input-group md:col-span-3">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-sky-900">
                    <input
                      type="checkbox"
                      checked={useCustomCoordsD}
                      onChange={(e) => {
                        const checked = e.target.checked
                        setUseCustomCoordsD(checked)
                        if (!checked && formD.ma_co_so) {
                          const selectedCS = coSo.find((c) => String(c.id) === String(formD.ma_co_so))
                          if (selectedCS && selectedCS.lon != null && selectedCS.lat != null) {
                            setFormD((prev) => ({ ...prev, lon: String(selectedCS.lon), lat: String(selectedCS.lat) }))
                          }
                        }
                      }}
                      className="h-4 w-4 rounded border-sky-400 text-sky-600"
                    />
                    Điểm xả nằm xa cơ sở (tích chọn để nhập tọa độ riêng; mặc định tự động lấy theo tọa độ cơ sở)
                  </label>
                </div>
                <div className="input-group">
                  <label className="label-field">Kinh độ (Longitude)</label>
                  <input type="number" step="0.000001"
                    className={`input-field !text-sm ${!useCustomCoordsD && formD.ma_co_so ? 'bg-stone-100 text-stone-600' : ''}`}
                    value={formD.lon}
                    readOnly={!useCustomCoordsD && !!formD.ma_co_so}
                    onChange={(e) => setFormD({ ...formD, lon: e.target.value })} />
                </div>
                <div className="input-group">
                  <label className="label-field">Vĩ độ (Latitude)</label>
                  <input type="number" step="0.000001"
                    className={`input-field !text-sm ${!useCustomCoordsD && formD.ma_co_so ? 'bg-stone-100 text-stone-600' : ''}`}
                    value={formD.lat}
                    readOnly={!useCustomCoordsD && !!formD.ma_co_so}
                    onChange={(e) => setFormD({ ...formD, lat: e.target.value })} />
                </div>
                <div className="input-group">
                  <label className="label-field">Trạng thái hoạt động</label>
                  <select 
                    className="input-field !text-sm"
                    value={formD.trang_thai}
                    onChange={(e) => setFormD({ ...formD, trang_thai: e.target.value })}
                  >
                    <option value="hoat_dong">🟢 Đang hoạt động</option>
                    <option value="canh_bao">🟡 Cảnh báo xả thải</option>
                    <option value="tam_dung">⏸️ Tạm ngừng xả</option>
                    <option value="dinh_chi">🔴 Đình chỉ / Chặn cống</option>
                    <option value="dong_cua">⚫ Đã đóng cống</option>
                  </select>
                </div>
              </div>
              <div className="mt-4 flex gap-3">
                <button type="submit" disabled={savingD} className="btn-primary">
                  {savingD ? 'Đang lưu...' : 'Lưu điểm xả'}
                </button>
                <button type="button" className="btn-secondary" onClick={() => { setShowFormD(false); setFormD(emptyDiem) }}>
                  Hủy
                </button>
              </div>
            </form>
          )}

          {/* Table Điểm xả */}
          <div className="card !p-0 overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between bg-stone-50/50">
              <p className="font-semibold text-stone-800">
                Danh sách điểm xả ({filteredDiem.length})
                {filterTrangThai !== 'ALL' && <span className="text-xs font-normal text-stone-500 ml-2">(Đang lọc)</span>}
              </p>
            </div>
            {loading ? (
              <div className="text-center py-12 text-stone-400">Đang tải dữ liệu...</div>
            ) : (
              <>
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th className="w-12">ID</th>
                      <th>Tên điểm xả</th>
                      <th>QCVN</th>
                      <th>Lưu lượng TK</th>
                      <th>Nguồn tiếp nhận</th>
                      <th>Đánh giá QCVN</th>
                      <th>Hoạt động</th>
                      {canManage && <th className="text-right w-44">Thao tác</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedDiem.map((d) => {
                      const isPaused = ['tam_dung', 'dinh_chi', 'dong_cua'].includes(d.trang_thai)
                      return (
                        <tr key={d.id} className={isPaused ? 'bg-amber-50/20' : ''}>
                          <td className="font-mono text-stone-500 text-xs">#{d.id}</td>
                          <td className="font-semibold text-stone-900 max-w-[180px] truncate" title={d.ten_diem_xa}>
                            {d.ten_diem_xa}
                          </td>
                          <td><span className={`chip ${qcvnBadge(d.qcvn_ap_dung)}`}>{d.qcvn_ap_dung?.replace('QCVN_', 'QCVN ')}</span></td>
                          <td className="text-stone-600">{d.luu_luong_thiet_ke ? `${d.luu_luong_thiet_ke} m³/ngày` : '—'}</td>
                          <td className="text-stone-600 text-sm max-w-[150px] truncate" title={d.nguon_tiep_nhan}>{d.nguon_tiep_nhan || '—'}</td>
                          <td>
                            <span className={`chip ${
                              d.trang_thai_qcvn === 'DAT' ? 'chip-green' :
                              d.trang_thai_qcvn === 'CANH_BAO' ? 'chip-yellow' :
                              d.trang_thai_qcvn === 'VI_PHAM' ? 'chip-red' : 'bg-stone-100 text-stone-500'
                            }`}>{d.trang_thai_qcvn || 'Chưa quan trắc'}</span>
                          </td>
                          <td>{trangThaiBadge(d.trang_thai || 'hoat_dong')}</td>

                          {canManage && (
                            <td className="text-right whitespace-nowrap">
                              <div className="flex items-center justify-end gap-1">
                                {/* Nút Khôi phục (Restore) khi đang tạm dừng/đóng */}
                                {isPaused ? (
                                  <button
                                    onClick={() => doiTrangThai('d', d.id, 'hoat_dong', d.ten_diem_xa)}
                                    className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors border border-emerald-200"
                                    title="Khôi phục hoạt động cho điểm xả này"
                                  >
                                    <ArrowPathIcon className="h-3.5 w-3.5" />
                                    Khôi phục
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => doiTrangThai('d', d.id, 'tam_dung', d.ten_diem_xa)}
                                    className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                                    title="Tạm dừng điểm xả"
                                  >
                                    <PauseCircleIcon className="h-4 w-4" />
                                  </button>
                                )}

                                {/* Nút Sửa */}
                                <button
                                  onClick={() => setEditingDiem({ ...d })}
                                  className="p-1.5 text-sky-600 hover:bg-sky-50 rounded-lg transition-colors"
                                  title="Chỉnh sửa điểm xả"
                                >
                                  <PencilSquareIcon className="h-4 w-4" />
                                </button>

                                {/* Nút Xóa */}
                                <button
                                  onClick={() => xoa('d', d.id, d.ten_diem_xa)}
                                  className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                  title="Xóa vĩnh viễn"
                                >
                                  <TrashIcon className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          )}
                        </tr>
                      )
                    })}
                    {!filteredDiem.length && (
                      <tr>
                        <td colSpan={canManage ? 8 : 7} className="text-center py-10 text-stone-400">
                          {search ? 'Không tìm thấy kết quả phù hợp.' : 'Chưa có điểm xả nào trong danh mục.'}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <PaginationBar
                page={page}
                setPage={setPage}
                pageSize={pageSize}
                setPageSize={setPageSize}
                total={filteredDiem.length}
              />
            </>
            )}
          </div>
        </>
      )}

      {/* ================= MODAL SỬA CƠ SỞ ================= */}
      {editingCoSo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 border border-stone-200 animate-slide-up max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100">
              <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
                <PencilSquareIcon className="h-6 w-6 text-sky-600" />
                Chỉnh sửa cơ sở xả thải #{editingCoSo.id}
              </h3>
              <button 
                onClick={() => setEditingCoSo(null)}
                className="p-1 text-stone-400 hover:text-stone-600 rounded-lg hover:bg-stone-100"
              >
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={capNhatCoSo} className="mt-4 space-y-4">
              <div className="grid md:grid-cols-2 gap-3">
                <div className="input-group md:col-span-2">
                  <label className="label-field">Tên cơ sở <span className="text-red-500">*</span></label>
                  <input
                    className="input-field"
                    value={editingCoSo.ten_co_so || ''}
                    onChange={(e) => setEditingCoSo({ ...editingCoSo, ten_co_so: e.target.value })}
                    required
                  />
                </div>
                <div className="input-group">
                  <label className="label-field">Mã số thuế</label>
                  <input
                    className="input-field"
                    value={editingCoSo.ma_so_thue || ''}
                    onChange={(e) => setEditingCoSo({ ...editingCoSo, ma_so_thue: e.target.value })}
                  />
                </div>
                <div className="input-group">
                  <label className="label-field">Loại hình sản xuất</label>
                  <input
                    className="input-field"
                    value={editingCoSo.loai_hinh_sx || ''}
                    onChange={(e) => setEditingCoSo({ ...editingCoSo, loai_hinh_sx: e.target.value })}
                  />
                </div>
                <div className="input-group">
                  <label className="label-field">Số giấy phép</label>
                  <input
                    className="input-field"
                    value={editingCoSo.giay_phep || ''}
                    onChange={(e) => setEditingCoSo({ ...editingCoSo, giay_phep: e.target.value })}
                  />
                </div>
                <div className="input-group">
                  <label className="label-field">Công nghệ xử lý</label>
                  <input
                    className="input-field"
                    value={editingCoSo.cong_nghe_xu_ly || ''}
                    onChange={(e) => setEditingCoSo({ ...editingCoSo, cong_nghe_xu_ly: e.target.value })}
                  />
                </div>
                <div className="input-group md:col-span-2">
                  <label className="label-field">Địa chỉ</label>
                  <input
                    className="input-field"
                    value={editingCoSo.dia_chi || ''}
                    onChange={(e) => setEditingCoSo({ ...editingCoSo, dia_chi: e.target.value })}
                  />
                </div>
                <div className="input-group">
                  <label className="label-field">Kinh độ (Longitude)</label>
                  <input
                    type="number"
                    step="0.000001"
                    placeholder="VD: 106.6652"
                    className="input-field"
                    value={editingCoSo.lon ?? ''}
                    onChange={(e) => setEditingCoSo({ ...editingCoSo, lon: e.target.value })}
                  />
                </div>
                <div className="input-group">
                  <label className="label-field">Vĩ độ (Latitude)</label>
                  <input
                    type="number"
                    step="0.000001"
                    placeholder="VD: 10.8387"
                    className="input-field"
                    value={editingCoSo.lat ?? ''}
                    onChange={(e) => setEditingCoSo({ ...editingCoSo, lat: e.target.value })}
                  />
                </div>
                <div className="input-group">
                  <label className="label-field">Quận/Huyện</label>
                  <select
                    className="input-field"
                    value={editingCoSo.quan_huyen_id || ''}
                    onChange={(e) => setEditingCoSo({ ...editingCoSo, quan_huyen_id: e.target.value })}
                  >
                    <option value="">— Chọn Quận/Huyện —</option>
                    {quanHuyen.map((q) => (
                      <option key={q.id} value={q.id}>{q.ten_quan} (ID: {q.id})</option>
                    ))}
                  </select>
                </div>
                <div className="input-group">
                  <label className="label-field">Trạng thái hoạt động</label>
                  <select
                    className="input-field font-semibold"
                    value={editingCoSo.trang_thai || 'hoat_dong'}
                    onChange={(e) => setEditingCoSo({ ...editingCoSo, trang_thai: e.target.value })}
                  >
                    <option value="hoat_dong" className="text-emerald-700">🟢 Hoạt động bình thường</option>
                    <option value="canh_bao" className="text-amber-700">🟡 Cảnh báo giám sát đặc biệt</option>
                    <option value="tam_dung" className="text-amber-700">⏸️ Tạm dừng hoạt động</option>
                    <option value="dinh_chi" className="text-red-700">🔴 Đình chỉ / Ngừng hoạt động</option>
                    <option value="dong_cua" className="text-stone-700">⚫ Đã đóng cửa vĩnh viễn</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-stone-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingCoSo(null)}
                  className="btn-secondary"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="btn-primary"
                >
                  {updating ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL SỬA ĐIỂM XẢ ================= */}
      {editingDiem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 border border-stone-200 animate-slide-up max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100">
              <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
                <PencilSquareIcon className="h-6 w-6 text-sky-600" />
                Chỉnh sửa điểm xả thải #{editingDiem.id}
              </h3>
              <button 
                onClick={() => setEditingDiem(null)}
                className="p-1 text-stone-400 hover:text-stone-600 rounded-lg hover:bg-stone-100"
              >
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={capNhatDiem} className="mt-4 space-y-4">
              <div className="grid md:grid-cols-2 gap-3">
                <div className="input-group md:col-span-2">
                  <label className="label-field">Tên điểm xả <span className="text-red-500">*</span></label>
                  <input
                    className="input-field"
                    value={editingDiem.ten_diem_xa || ''}
                    onChange={(e) => setEditingDiem({ ...editingDiem, ten_diem_xa: e.target.value })}
                    required
                  />
                </div>
                <div className="input-group">
                  <label className="label-field">Thuộc cơ sở</label>
                  <select
                    className="input-field"
                    value={editingDiem.ma_co_so || ''}
                    onChange={(e) => setEditingDiem({ ...editingDiem, ma_co_so: e.target.value })}
                  >
                    <option value="">— Chọn cơ sở —</option>
                    {coSo.map((c) => <option key={c.id} value={c.id}>{c.ten_co_so}</option>)}
                  </select>
                </div>
                <div className="input-group">
                  <label className="label-field">QCVN áp dụng</label>
                  <select
                    className="input-field"
                    value={editingDiem.qcvn_ap_dung || 'QCVN_40:2011'}
                    onChange={(e) => setEditingDiem({ ...editingDiem, qcvn_ap_dung: e.target.value })}
                  >
                    <option value="QCVN_40:2011">QCVN 40:2011 (Công nghiệp)</option>
                    <option value="QCVN_14:2008">QCVN 14:2008 (Sinh hoạt)</option>
                  </select>
                </div>
                <div className="input-group">
                  <label className="label-field">Lưu lượng TK (m³/ngày)</label>
                  <input
                    type="number"
                    className="input-field"
                    value={editingDiem.luu_luong_thiet_ke ?? ''}
                    onChange={(e) => setEditingDiem({ ...editingDiem, luu_luong_thiet_ke: e.target.value })}
                  />
                </div>
                <div className="input-group">
                  <label className="label-field">Q tiếp nhận (m³/s)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="input-field"
                    value={editingDiem.luu_luong_tiep_nhan ?? ''}
                    onChange={(e) => setEditingDiem({ ...editingDiem, luu_luong_tiep_nhan: e.target.value })}
                  />
                </div>
                <div className="input-group md:col-span-2">
                  <label className="label-field">Nguồn tiếp nhận</label>
                  <input
                    className="input-field"
                    value={editingDiem.nguon_tiep_nhan || ''}
                    onChange={(e) => setEditingDiem({ ...editingDiem, nguon_tiep_nhan: e.target.value })}
                  />
                </div>
                <div className="input-group">
                  <label className="label-field">Kinh độ (Longitude)</label>
                  <input
                    type="number"
                    step="0.000001"
                    placeholder="VD: 106.6652"
                    className="input-field"
                    value={editingDiem.lon ?? ''}
                    onChange={(e) => setEditingDiem({ ...editingDiem, lon: e.target.value })}
                  />
                </div>
                <div className="input-group">
                  <label className="label-field">Vĩ độ (Latitude)</label>
                  <input
                    type="number"
                    step="0.000001"
                    placeholder="VD: 10.8387"
                    className="input-field"
                    value={editingDiem.lat ?? ''}
                    onChange={(e) => setEditingDiem({ ...editingDiem, lat: e.target.value })}
                  />
                </div>
                <div className="input-group">
                  <label className="label-field">Trạng thái hoạt động</label>
                  <select
                    className="input-field font-semibold"
                    value={editingDiem.trang_thai || 'hoat_dong'}
                    onChange={(e) => setEditingDiem({ ...editingDiem, trang_thai: e.target.value })}
                  >
                    <option value="hoat_dong" className="text-emerald-700">🟢 Đang hoạt động bình thường</option>
                    <option value="canh_bao" className="text-amber-700">🟡 Cảnh báo xả thải</option>
                    <option value="tam_dung" className="text-amber-700">⏸️ Tạm ngừng xả thải</option>
                    <option value="dinh_chi" className="text-red-700">🔴 Đình chỉ / Chặn cống</option>
                    <option value="dong_cua" className="text-stone-700">⚫ Đã đóng cống vĩnh viễn</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-stone-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingDiem(null)}
                  className="btn-secondary"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="btn-primary"
                >
                  {updating ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}

export default DataCenter
