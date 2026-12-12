import React, { useEffect, useMemo, useRef, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, GeoJSON, Circle, CircleMarker, Polyline, Pane, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import { toast } from 'react-hot-toast'
import { Icon } from '@iconify/react'
import MapResizeFix from './MapResizeFix'
import api from '../api/client'
import { useAuth } from '../context/AuthContext'
import {
  FunnelIcon, MagnifyingGlassIcon, Squares2X2Icon,
  MapPinIcon, AdjustmentsHorizontalIcon,
  XMarkIcon, InformationCircleIcon
} from '@heroicons/react/24/outline'

// ===== Custom icons =====
const createCustomIcon = (status, opStatus = 'hoat_dong') => {
  const isClosedOrPaused = ['tam_dung', 'dinh_chi', 'dong_cua'].includes(opStatus)
  const cfg = isClosedOrPaused
    ? { color: '#64748b', shadow: '#334155', symbol: opStatus === 'dong_cua' ? '×' : '⏸', pulseClass: '' }
    : ({
        DAT:             { color: '#16a34a', shadow: '#14532d', symbol: '✓', pulseClass: '' },
        CANH_BAO:        { color: '#d97706', shadow: '#92400e', symbol: '!', pulseClass: 'pulse-warning' },
        VI_PHAM:         { color: '#dc2626', shadow: '#7f1d1d', symbol: '✕', pulseClass: 'pulse-violation' },
        CHUA_QUAN_TRAC:  { color: '#64748b', shadow: '#334155', symbol: '?', pulseClass: '' },
      }[status] || { color: '#0284c7', shadow: '#0c4a6e', symbol: '•', pulseClass: '' })

  return L.divIcon({
    className: 'custom-marker',
    html: `<div class="${cfg.pulseClass}" style="
      background: ${cfg.color};
      width: 26px; height: 26px;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      border: 3px solid white;
      box-shadow: 0 4px 14px ${cfg.shadow}80;
      transition: all .25s ease-in-out;
      display: flex; align-items: center; justify-content: center;
    "><div style="transform:rotate(45deg);text-align:center;font-size:11px;color:white;font-weight:bold">${cfg.symbol}</div></div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 26],
    popupAnchor: [0, -28],
  })
}

const paIcon = L.divIcon({
  className: 'custom-marker',
  html: `<div style="background:#b45309;width:16px;height:16px;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,.4)"></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
})

const ClickCapture = ({ onClick }) => {
  useMapEvents({ click: (e) => onClick?.(e.latlng) })
  return null
}

const MapFlyController = ({ target }) => {
  const map = useMap()
  useEffect(() => {
    if (target && target.lat != null && target.lon != null) {
      map.flyTo([target.lat, target.lon], target.zoom || 16, { duration: 0.7 })
    }
  }, [target, map])
  return null
}

// ===== Autocomplete Component =====
const AutocompleteInput = ({
  value,
  onChange,
  onSelect = null,
  suggestions = [],
  placeholder = '',
  className = '',
  maxSuggestions = 3,
  icon = null,
}) => {
  const [open, setOpen] = useState(false)
  const [focused, setFocused] = useState(false)
  const ref = useRef(null)

  // Lọc gợi ý dựa trên giá trị đã nhập
  const filtered = useMemo(() => {
    if (!value || value.length < 1) return suggestions.slice(0, maxSuggestions)
    const kw = value.toLowerCase()
    return suggestions
      .filter((s) => s.toLowerCase().includes(kw) && s.toLowerCase() !== kw)
      .slice(0, maxSuggestions)
  }, [value, suggestions, maxSuggestions])

  // Đóng dropdown khi click ra ngoài
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const showDropdown = open && focused && filtered.length > 0

  return (
    <div ref={ref} className="relative">
      {icon && (
        <div className="absolute left-3 top-1/2 -translate-y-1/2 z-10 pointer-events-none">
          {icon}
        </div>
      )}
      <input
        className={className}
        placeholder={placeholder}
        value={value}
        onChange={(e) => { onChange(e.target.value); setOpen(true) }}
        onFocus={() => { setFocused(true); setOpen(true) }}
        onBlur={() => setTimeout(() => setFocused(false), 150)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && filtered.length > 0) {
            e.preventDefault()
            onChange(filtered[0])
            onSelect?.(filtered[0])
            setOpen(false)
          }
        }}
        autoComplete="off"
      />
      {showDropdown && (
        <ul className="absolute z-[700] left-0 right-0 top-full mt-1 bg-white border border-stone-200 rounded-xl shadow-xl overflow-hidden">
          {filtered.map((s, i) => (
            <li
              key={i}
              onMouseDown={() => { onChange(s); onSelect?.(s); setOpen(false) }}
              className={`px-3 py-2 text-sm cursor-pointer hover:bg-sky-50 hover:text-sky-800 flex items-center gap-2 transition-colors ${
                i < filtered.length - 1 ? 'border-b border-stone-100' : ''
              }`}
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

const statusMap = {
  ALL:             { label: 'Tất cả',         color: 'bg-stone-100 text-stone-700' },
  DAT:             { label: 'Đạt chuẩn',      color: 'bg-emerald-100 text-emerald-800' },
  CANH_BAO:        { label: 'Cảnh báo',       color: 'bg-amber-100 text-amber-800' },
  VI_PHAM:         { label: 'Vi phạm',        color: 'bg-red-100 text-red-800' },
  CHUA_QUAN_TRAC:  { label: 'Chưa quan trắc', color: 'bg-slate-100 text-slate-700' },
}

const MainMap = () => {
  const { isStaff } = useAuth()

  // Data
  const [diemXaThai, setDiemXaThai]   = useState([])
  const [songRach, setSongRach]         = useState(null)
  const [quanHuyen, setQuanHuyen]       = useState(null)
  const [phuongXa, setPhuongXa]         = useState(null)
  const [phanAnh, setPhanAnh]           = useState(null)
  const [heat, setHeat]                 = useState([])
  const [loading, setLoading]           = useState(true)

  // UI
  const [layers, setLayers]       = useState({ quan: true, phuong: false, song: true, diem: true, heat: false, pa: false })
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [keyword, setKeyword]           = useState('')
  const [selected, setSelected]         = useState(null)
  const [flyTarget, setFlyTarget]       = useState(null)
  const [buffer, setBuffer]             = useState(null)
  const [banKinh, setBanKinh]           = useState(500)
  const [measure, setMeasure]           = useState([])
  const [sideOpen, setSideOpen]         = useState(true)
  const [activeTab, setActiveTab]       = useState('filter')

  const [query, setQuery] = useState({
    loai_hinh_sx: '', luu_luong_min: '', trang_thai_qcvn: '', khoang_cach_song_m: ''
  })

  useEffect(() => {
    const boot = async () => {
      try {
        const [d, s, q, px, h] = await Promise.all([
          api.get('/api/diem-xa-thai/geojson'),
          api.get('/api/song-rach/geojson'),
          api.get('/api/quan-huyen/geojson/all'),
          api.get('/api/phuong-xa/geojson'),
          api.get('/api/gis/heatmap'),
        ])
        setDiemXaThai(d.data.features || [])
        setSongRach(s.data)
        setQuanHuyen(q.data)
        setPhuongXa(px.data)
        setHeat(h.data.points || [])
      } catch {
        toast.error('Lỗi tải dữ liệu bản đồ')
      } finally {
        setLoading(false)
      }
    }
    boot()
  }, [])

  const loadPA = async () => {
    if (phanAnh) return
    try {
      const { data } = await api.get('/api/phan-anh/geojson')
      setPhanAnh(data)
    } catch { toast.error('Không tải được phản ánh') }
  }

  const filtered = useMemo(() => {
    return diemXaThai.filter((f) => {
      const p = f.properties || {}
      if (statusFilter !== 'ALL' && p.trang_thai_qcvn !== statusFilter) return false
      if (keyword) {
        const blob = `${p.ten || ''} ${p.co_so || ''}`.toLowerCase()
        if (!blob.includes(keyword.toLowerCase())) return false
      }
      return true
    })
  }, [diemXaThai, statusFilter, keyword])

  // ===== Gợi ý autocomplete từ dữ liệu đã load =====
  const suggestKeyword = useMemo(() => {
    const names = new Set()
    diemXaThai.forEach((f) => {
      if (f.properties?.ten) names.add(f.properties.ten)
      if (f.properties?.co_so) names.add(f.properties.co_so)
    })
    return [...names]
  }, [diemXaThai])

  const suggestLoaiHinh = useMemo(() => {
    const vals = new Set()
    diemXaThai.forEach((f) => {
      if (f.properties?.loai_hinh_sx) vals.add(f.properties.loai_hinh_sx)
    })
    // Fallback: thêm các loại hình phổ biến
    const defaults = [
      'Dệt nhuộm', 'Chế biến thực phẩm', 'Hóa chất & Sơn',
      'Thuộc da & Cao su', 'Chế biến thủy sản', 'KCN',
      'Nhà máy giấy', 'Điện tử', 'Cơ khí', 'Trường học',
    ]
    defaults.forEach((d) => vals.add(d))
    return [...vals]
  }, [diemXaThai])

  const suggestNguonNhan = useMemo(() => {
    const vals = new Set()
    diemXaThai.forEach((f) => {
      if (f.properties?.nguon_tiep_nhan) vals.add(f.properties.nguon_tiep_nhan)
    })
    return [...vals]
  }, [diemXaThai])

  const phanTichBuffer = async (diem) => {
    try {
      const { data } = await api.post('/api/gis/vung-dem/phan-tich', {
        diem_xa_thai_id: diem.properties.id,
        ban_kinh_m: Number(banKinh),
      })
      setBuffer({
        geo: data.vung_dem_geojson,
        ds: data.danh_sach_nhay_cam,
        r: data.ban_kinh_m,
        center: [diem.geometry.coordinates[1], diem.geometry.coordinates[0]],
      })
      toast.success(`Vùng đệm ${data.ban_kinh_m}m · ${data.danh_sach_nhay_cam.length} đối tượng`)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Không phân tích được vùng đệm')
    }
  }

  const chayTruyVan = async () => {
    try {
      const params = {}
      Object.entries(query).forEach(([k, v]) => { if (v) params[k] = v })
      const { data } = await api.get('/api/truy-van/khong-gian', { params })
      setDiemXaThai(data.features || [])
      toast.success(`Tìm thấy ${data.so_luong} điểm`)
    } catch { toast.error('Truy vấn thất bại') }
  }

  const resetDiem = async () => {
    try {
      const { data } = await api.get('/api/diem-xa-thai/geojson')
      setDiemXaThai(data.features || [])
      setQuery({ loai_hinh_sx: '', luu_luong_min: '', trang_thai_qcvn: '', khoang_cach_song_m: '' })
      toast.success('Đã khôi phục tất cả điểm')
    } catch {}
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-72px)]">
        <div className="text-center">
          <div className="relative mx-auto w-16 h-16">
            <div className="absolute inset-0 rounded-full border-4 border-sky-100" />
            <div className="absolute inset-0 rounded-full border-4 border-t-sky-600 animate-spin" />
          </div>
          <p className="mt-4 font-medium text-stone-600">Đang tải bản đồ GIS...</p>
          <p className="text-sm text-stone-400 mt-1">Kết nối PostGIS</p>
        </div>
      </div>
    )
  }

  const counts = { ALL: filtered.length, DAT: 0, CANH_BAO: 0, VI_PHAM: 0 }
  filtered.forEach(f => { const s = f.properties?.trang_thai_qcvn; if (s) counts[s] = (counts[s] || 0) + 1 })

  const tabs = [
    { id: 'filter', label: 'Lọc', icon: FunnelIcon },
    { id: 'query',  label: 'Query', icon: AdjustmentsHorizontalIcon },
    { id: 'buffer', label: 'Buffer', icon: MapPinIcon },
    { id: 'legend', label: 'Chú giải', icon: Squares2X2Icon },
  ]

  const layerItems = [
    { key: 'quan',   icon: 'carbon:polygon',        label: 'Ranh giới quận/huyện', color: 'text-amber-700' },
    { key: 'phuong', icon: 'carbon:grid',           label: 'Phường/xã',           color: 'text-emerald-600' },
    { key: 'song',   icon: 'carbon:wave-direction', label: 'Sông rạch',            color: 'text-sky-600' },
    { key: 'diem',   icon: 'carbon:location-filled',label: 'Điểm xả thải',         color: 'text-red-600' },
    { key: 'heat',   icon: 'carbon:fire',           label: 'Heatmap ô nhiễm',      color: 'text-orange-600' },
    { key: 'pa',     icon: 'carbon:chat',           label: 'Phản ánh cộng đồng',   color: 'text-purple-600' },
  ]

  return (
    <div className="grid lg:grid-cols-[320px_1fr] min-h-[calc(100vh-72px)] relative">
      {/* ===== SIDEBAR ===== */}
      <aside
        className={`bg-white/97 border-r border-stone-200 flex flex-col overflow-hidden transition-all duration-300 ${
          sideOpen ? 'w-full lg:w-80' : 'w-0 lg:w-0 overflow-hidden'
        }`}
        style={{ maxHeight: 'calc(100vh - 72px)' }}
      >
        {/* Sidebar Header */}
        <div className="flex-shrink-0 p-4 border-b border-stone-100 bg-gradient-to-r from-sky-50 to-emerald-50">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-sky-900">Bản đồ giám sát</h2>
              <p className="text-xs text-stone-500 mt-0.5">{counts.ALL} điểm đang hiển thị</p>
            </div>
            <div className="flex gap-1">
              {Object.entries(statusMap).filter(([k]) => k !== 'ALL').map(([k]) => (
                <span key={k} className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${statusMap[k].color}`}>
                  {counts[k] || 0}
                </span>
              ))}
            </div>
          </div>

          {/* Search với Autocomplete */}
          <div className="mt-3">
            <AutocompleteInput
              value={keyword}
              onChange={setKeyword}
              onSelect={(picked) => {
                const kw = (picked || '').toLowerCase()
                const match = diemXaThai.find((f) => {
                  const p = f.properties || {}
                  return (p.ten || '').toLowerCase() === kw || (p.co_so || '').toLowerCase() === kw
                }) || diemXaThai.find((f) => {
                  const p = f.properties || {}
                  return `${p.ten || ''} ${p.co_so || ''}`.toLowerCase().includes(kw)
                })
                if (match?.geometry?.coordinates) {
                  setStatusFilter('ALL')
                  setLayers((prev) => ({ ...prev, diem: true }))
                  setSelected(match)
                  setFlyTarget({
                    lon: match.geometry.coordinates[0],
                    lat: match.geometry.coordinates[1],
                    zoom: 16,
                    key: Date.now(),
                  })
                }
              }}
              suggestions={suggestKeyword}
              placeholder="Tìm cơ sở / điểm xả..."
              className="input-field !pl-9 !py-2 !text-sm"
              maxSuggestions={5}
              icon={<MagnifyingGlassIcon className="h-4 w-4 text-stone-400" />}
            />
          </div>
        </div>

        {/* Tab Nav */}
        <div className="flex-shrink-0 flex border-b border-stone-100">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex-1 flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold transition-colors ${
                activeTab === t.id
                  ? 'text-sky-700 border-b-2 border-sky-600 bg-sky-50'
                  : 'text-stone-500 hover:text-stone-700 hover:bg-stone-50'
              }`}
            >
              <t.icon className="h-4 w-4" />
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab Content (scrollable) */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">

          {/* ---- FILTER TAB ---- */}
          {activeTab === 'filter' && (
            <>
              {/* Status buttons */}
              <div>
                <p className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">Trạng thái QCVN</p>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(statusMap).map(([k, v]) => (
                    <button
                      key={k}
                      onClick={() => setStatusFilter(k)}
                      className={`flex items-center justify-between gap-1 px-3 py-2 rounded-xl border text-xs font-semibold transition-all ${
                        statusFilter === k
                          ? `${v.color} border-current shadow-sm`
                          : 'bg-white border-stone-200 text-stone-600 hover:border-stone-300'
                      }`}
                    >
                      <span>{v.label}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${statusFilter === k ? 'bg-white/60' : 'bg-stone-100'}`}>
                        {counts[k] || 0}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Layers */}
              <div>
                <p className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">Lớp bản đồ</p>
                <div className="space-y-2">
                  {layerItems.map(({ key, icon, label, color }) => (
                    <label key={key} className="flex items-center gap-3 cursor-pointer p-2 rounded-xl hover:bg-stone-50 transition-colors">
                      <div
                        className={`relative h-5 w-9 rounded-full transition-colors ${layers[key] ? 'bg-sky-600' : 'bg-stone-200'}`}
                        onClick={() => {
                          const on = !layers[key]
                          setLayers({ ...layers, [key]: on })
                          if (key === 'pa' && on) loadPA()
                        }}
                      >
                        <div className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${layers[key] ? 'translate-x-4' : ''}`} />
                      </div>
                      <Icon icon={icon} className={`h-4 w-4 ${color}`} />
                      <span className="text-sm font-medium text-stone-700">{label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Measure */}
              <div className="rounded-xl bg-stone-50 border border-stone-200 p-3">
                <p className="text-xs font-semibold text-stone-600 mb-1 flex items-center gap-1.5">
                  <Icon icon="carbon:ruler" className="h-4 w-4 text-purple-600" />
                  Đo khoảng cách
                </p>
                <p className="text-xs text-stone-500">Click 2 điểm trên bản đồ để đo khoảng cách.</p>
                {measure.length === 2 && (
                  <p className="mt-2 font-bold text-sky-800 text-sm">
                    Khoảng cách: ≈ {L.latLng(measure[0]).distanceTo(L.latLng(measure[1])).toFixed(0)} m
                  </p>
                )}
                {measure.length > 0 && (
                  <button className="mt-2 text-xs text-red-500 hover:text-red-700 underline" onClick={() => setMeasure([])}>
                    Xóa đường đo
                  </button>
                )}
              </div>
            </>
          )}

          {/* ---- QUERY TAB (staff only) ---- */}
          {activeTab === 'query' && (
            <div className="space-y-3">
              {!isStaff ? (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-center">
                  <Icon icon="carbon:locked" className="h-6 w-6 text-amber-700 mx-auto mb-2" />
                  <p className="text-amber-800 text-sm font-medium">Chức năng này dành cho Staff và Admin.</p>
                </div>
              ) : (
                <>
                  <p className="text-xs font-semibold text-stone-500 uppercase tracking-wide">Truy vấn đa tiêu chí</p>
                  <AutocompleteInput
                    value={query.loai_hinh_sx}
                    onChange={(v) => setQuery({ ...query, loai_hinh_sx: v })}
                    suggestions={suggestLoaiHinh}
                    placeholder="Loại hình SX (vd: Dệt nhuộm...)"
                    className="input-field !text-sm"
                    maxSuggestions={3}
                  />
                  <AutocompleteInput
                    value={query.luu_luong_min}
                    onChange={(v) => setQuery({ ...query, luu_luong_min: v })}
                    suggestions={['100', '500', '1000', '2000', '5000', '10000']}
                    placeholder="Lưu lượng tối thiểu (m³/ngày)"
                    className="input-field !text-sm"
                    maxSuggestions={3}
                  />
                  <select
                    className="input-field !text-sm"
                    value={query.trang_thai_qcvn}
                    onChange={(e) => setQuery({ ...query, trang_thai_qcvn: e.target.value })}
                  >
                    <option value="">-- Trạng thái QCVN --</option>
                    <option value="DAT">Đạt chuẩn</option>
                    <option value="CANH_BAO">Cảnh báo</option>
                    <option value="VI_PHAM">Vi phạm</option>
                  </select>
                  <AutocompleteInput
                    value={query.khoang_cach_song_m}
                    onChange={(v) => setQuery({ ...query, khoang_cach_song_m: v })}
                    suggestions={['200', '500', '1000', '2000', '5000']}
                    placeholder="Gần sông ≤ (mét)"
                    className="input-field !text-sm"
                    maxSuggestions={3}
                  />
                  <div className="flex gap-2">
                    <button className="btn-success flex-1 !text-sm !py-2" onClick={chayTruyVan}>Lọc không gian</button>
                    <button className="btn-secondary !text-sm !py-2" onClick={resetDiem}>Reset</button>
                  </div>
                  <p className="text-xs text-stone-400">VD: Dệt nhuộm &gt;1000m³/ngày, COD vượt ngưỡng, cách sông &lt;2km.</p>
                </>
              )}
            </div>
          )}

          {/* ---- BUFFER TAB ---- */}
          {activeTab === 'buffer' && (
            <div className="space-y-3">
              <p className="text-xs font-semibold text-stone-500 uppercase tracking-wide">Phân tích vùng đệm</p>
              <div>
                <label className="text-sm font-medium text-stone-700 block mb-1.5">Bán kính vùng đệm</label>
                <select className="input-field !text-sm" value={banKinh} onChange={(e) => setBanKinh(e.target.value)}>
                  {[200, 500, 1000, 2000, 5000].map((n) => (
                    <option key={n} value={n}>{n >= 1000 ? `${n/1000} km` : `${n} m`}</option>
                  ))}
                </select>
              </div>
              <div className="rounded-xl bg-sky-50 border border-sky-200 p-3 text-xs text-sky-800">
                <p className="font-semibold mb-1 flex items-center gap-1">
                  <Icon icon="carbon:information" className="h-4 w-4 text-sky-600" />
                  Hướng dẫn
                </p>
                <p>Click vào điểm xả thải trên bản đồ → nhấn nút <strong>Phân tích Buffer {banKinh}m</strong> trong popup để xác định vùng ảnh hưởng.</p>
              </div>
              {buffer?.ds && (
                <div>
                  <p className="text-xs font-semibold text-stone-600 mb-2">Đối tượng trong vùng đệm ({buffer.ds.length})</p>
                  <div className="max-h-48 overflow-y-auto space-y-1.5">
                    {buffer.ds.map((x, i) => (
                      <div key={i} className="flex justify-between text-xs bg-sky-50 rounded-lg px-2 py-1.5">
                        <span className="text-stone-700 font-medium">{x.ten_doi_tuong}</span>
                        <span className="text-sky-700">{Math.round(x.khoang_cach_m)}m</span>
                      </div>
                    ))}
                    {!buffer.ds.length && <p className="text-stone-400 text-xs">Không có đối tượng trong vùng đệm.</p>}
                  </div>
                  <button className="mt-2 text-xs text-red-500 underline" onClick={() => setBuffer(null)}>Xóa vùng đệm</button>
                </div>
              )}
            </div>
          )}

          {/* ---- LEGEND TAB ---- */}
          {activeTab === 'legend' && (
            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">Trạng thái điểm xả</p>
                {[
                  { color: 'bg-emerald-600', label: 'Đạt chuẩn QCVN' },
                  { color: 'bg-amber-500',   label: 'Cảnh báo (≥80% ngưỡng)' },
                  { color: 'bg-red-600',     label: 'Vi phạm QCVN' },
                  { color: 'bg-sky-500',     label: 'Chưa có dữ liệu' },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-2 py-1.5">
                    <div className={`h-3.5 w-3.5 rounded-full ${item.color} shadow-sm`} />
                    <span className="text-sm text-stone-700">{item.label}</span>
                  </div>
                ))}
              </div>
              <div>
                <p className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">Lớp bản đồ</p>
                {[
                  { color: 'border-b-2 border-sky-500 w-6', label: 'Sông rạch' },
                  { color: 'border border-dashed border-amber-700 w-6', label: 'Ranh quận/huyện' },
                  { color: 'border border-emerald-600 w-6', label: 'Phường/xã' },
                  { color: 'border border-dashed border-purple-700 w-6', label: 'Phản ánh cộng đồng' },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-2 py-1">
                    <div className={`h-0 ${item.color}`} />
                    <span className="text-sm text-stone-700">{item.label}</span>
                  </div>
                ))}
              </div>
              <div>
                <p className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">Heatmap</p>
                <div className="h-4 w-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 to-red-500" />
                <div className="flex justify-between text-xs text-stone-500 mt-1">
                  <span>Thấp</span><span>Trung bình</span><span>Cao</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* ===== MAP ===== */}
      <div className="relative">
        <button
          onClick={() => setSideOpen(!sideOpen)}
          className="absolute top-3 left-3 z-[600] bg-white shadow-md rounded-xl p-2 hover:bg-sky-50 transition-colors border border-stone-200"
          title={sideOpen ? 'Thu bảng điều khiển' : 'Mở bảng điều khiển'}
        >
          {sideOpen
            ? <XMarkIcon className="h-5 w-5 text-stone-600" />
            : <AdjustmentsHorizontalIcon className="h-5 w-5 text-sky-700" />
          }
        </button>

        <MapContainer
          center={[10.8231, 106.6297]}
          zoom={11}
          style={{ height: 'calc(100vh - 72px)', width: '100%' }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap contributors"
          />
          <MapResizeFix />
          <MapFlyController target={flyTarget} />
          <ClickCapture onClick={(ll) => setMeasure((m) => (m.length >= 2 ? [ll] : [...m, ll]))} />

          {/* Pane Ranh giới hành chính (quận/huyện, phường/xã) - zIndex: 400 */}
          <Pane name="boundariesPane" style={{ zIndex: 400 }}>
            {layers.quan && quanHuyen && (
              <GeoJSON
                data={quanHuyen}
                style={() => ({
                  color: '#c2410c',
                  weight: 1.6,
                  fillColor: '#c2410c',
                  fillOpacity: 0.02,
                  dashArray: '6 4'
                })}
              />
            )}
            {layers.phuong && phuongXa && (
              <GeoJSON
                data={phuongXa}
                style={() => ({
                  color: '#16a34a',
                  weight: 1,
                  fillOpacity: 0.02
                })}
              />
            )}
          </Pane>

          {/* Pane Thủy văn Sông rạch - zIndex: 450 (LUÔN NẰM TRÊN ranh giới quận huyện, không bao giờ bị đè) */}
          <Pane name="riversPane" style={{ zIndex: 450 }}>
            {layers.song && songRach && (
              <GeoJSON
                data={songRach}
                style={(feature) => {
                  const loai = feature?.properties?.loai || ''
                  if (loai === 'song_chinh') return { color: '#0369a1', weight: 5, opacity: 0.95, lineCap: 'round', lineJoin: 'round' }
                  if (loai === 'kenh_noi_do') return { color: '#0284c7', weight: 3.5, opacity: 0.9, lineCap: 'round', lineJoin: 'round' }
                  if (loai === 'kenh_chinh') return { color: '#38bdf8', weight: 2.5, opacity: 0.85, lineCap: 'round', lineJoin: 'round' }
                  return { color: '#7dd3fc', weight: 1.5, opacity: 0.75, lineCap: 'round', lineJoin: 'round' }
                }}
                onEachFeature={(feature, layer) => {
                  if (feature.properties?.ten) {
                    layer.bindTooltip(
                      `<div class="font-bold text-sky-900 text-xs">${feature.properties.ten}</div><div class="text-[10px] text-stone-500">Độ dài: ~${feature.properties.do_dai_km || 0} km</div>`,
                      { sticky: true, className: 'glass-card !py-1 !px-2.5 !border-sky-300 !shadow-md' }
                    )
                  }
                }}
              />
            )}
          </Pane>
          {layers.heat && heat.map((p, i) => (
            <CircleMarker
              key={i}
              center={[p.lat, p.lng]}
              radius={10 + p.weight * 22}
              pathOptions={{
                color: 'transparent',
                fillColor: p.weight > 0.8 ? '#dc2626' : p.weight > 0.5 ? '#ea580c' : p.weight > 0.3 ? '#eab308' : '#16a34a',
                fillOpacity: 0.3,
              }}
            />
          ))}
          {layers.diem && filtered.map((diem) => {
            const effectiveOp = ['tam_dung', 'dinh_chi', 'dong_cua'].includes(diem.properties.co_so_trang_thai)
              ? diem.properties.co_so_trang_thai
              : diem.properties.trang_thai
            const isPaused = ['tam_dung', 'dinh_chi', 'dong_cua'].includes(effectiveOp)
            const qcvnSt = diem.properties.trang_thai_qcvn
            return (
            <Marker
              key={diem.properties.id}
              position={[diem.geometry.coordinates[1], diem.geometry.coordinates[0]]}
              icon={createCustomIcon(qcvnSt, effectiveOp)}
              eventHandlers={{ click: () => setSelected(diem) }}
            >
              <Popup>
                <div className="min-w-[240px] text-sm overflow-hidden -m-1">
                  <div className="bg-gradient-to-r from-sky-800 to-emerald-800 text-white p-3 rounded-t-xl">
                    <p className="font-bold text-sm leading-tight text-white drop-shadow-sm">{diem.properties.ten}</p>
                    <p className="text-[11px] text-sky-100/90 mt-0.5 truncate">{diem.properties.co_so}</p>
                  </div>
                  <div className="p-3 bg-white space-y-2.5">
                    {isPaused ? (
                      <div className="space-y-1.5">
                        <div className="px-2.5 py-1.5 rounded-lg bg-stone-100 border border-stone-300 text-xs font-semibold text-stone-700 flex items-center justify-between">
                          <span>
                            {effectiveOp === 'dong_cua'
                              ? '⚫ Đã đóng cửa vĩnh viễn'
                              : effectiveOp === 'dinh_chi'
                              ? '🔴 Đang bị đình chỉ hoạt động'
                              : '⏸️ Đang tạm dừng hoạt động'}
                          </span>
                        </div>
                        <p className="text-[11px] text-stone-500 italic">
                          Không còn hoạt động xả thải (Mẫu cũ gần nhất:{' '}
                          {qcvnSt === 'DAT' ? 'Đạt chuẩn' : qcvnSt === 'CANH_BAO' ? 'Cảnh báo' : qcvnSt === 'VI_PHAM' ? 'Vi phạm' : 'Chưa quan trắc'})
                        </p>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-stone-500 font-medium">Trạng thái QCVN:</span>
                        <span className={`chip flex-shrink-0 ${
                          qcvnSt === 'DAT' ? 'chip-green' :
                          qcvnSt === 'CANH_BAO' ? 'chip-yellow' :
                          qcvnSt === 'VI_PHAM' ? 'chip-red' : 'bg-slate-100 text-slate-700'
                        }`}>{
                          qcvnSt === 'DAT' ? '✓ Đạt chuẩn' :
                          qcvnSt === 'CANH_BAO' ? '⚠ Cảnh báo' :
                          qcvnSt === 'VI_PHAM' ? '✕ Vi phạm' : '? Chưa quan trắc'
                        }</span>
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-2 rounded-xl border border-slate-100">
                      <div>
                        <span className="text-stone-400 block text-[10px] uppercase font-semibold">Quy chuẩn</span>
                        <span className="font-bold text-stone-800">{diem.properties.qcvn_ap_dung || 'QCVN 40'}</span>
                      </div>
                      <div>
                        <span className="text-stone-400 block text-[10px] uppercase font-semibold">Lưu lượng TK</span>
                        <span className="font-bold text-sky-700">{diem.properties.luu_luong_thiet_ke ?? '—'} m³/ng</span>
                      </div>
                    </div>
                    {diem.properties.nguon_tiep_nhan && (
                      <div className="text-xs text-stone-600 flex items-center gap-1">
                        <Icon icon="carbon:wave-direction" className="h-3.5 w-3.5 text-sky-600 flex-shrink-0" />
                        <span className="truncate">Nguồn nhận: <b>{diem.properties.nguon_tiep_nhan}</b></span>
                      </div>
                    )}
                    <div className="text-[11px] text-stone-500 font-mono bg-stone-50 px-2 py-1 rounded border border-stone-100">
                      Tọa độ: {diem.geometry.coordinates[1].toFixed(6)}, {diem.geometry.coordinates[0].toFixed(6)}
                    </div>
                    <button
                      className="btn-primary btn-sm w-full !text-xs !py-2 flex items-center justify-center gap-1.5 shadow-sm"
                      onClick={() => phanTichBuffer(diem)}
                    >
                      <Icon icon="carbon:radar" className="h-4 w-4" />
                      Phân tích vùng đệm {banKinh}m
                    </button>
                  </div>
                </div>
              </Popup>
            </Marker>
          )})}
          {layers.pa && phanAnh?.features?.map((f) => (
            <Marker
              key={`pa-${f.properties.id}`}
              position={[f.geometry.coordinates[1], f.geometry.coordinates[0]]}
              icon={paIcon}
            >
              <Popup>
                <div className="text-sm p-1">
                  <p className="font-bold">Phản ánh #{f.properties.id}</p>
                  <p className="text-stone-600 text-xs mt-1">{f.properties.noi_dung}</p>
                  <span className="chip chip-brown mt-1">{f.properties.trang_thai}</span>
                </div>
              </Popup>
            </Marker>
          ))}
          {buffer?.center && (
            <Circle
              center={buffer.center}
              radius={buffer.r}
              pathOptions={{ color: '#0284c7', fillColor: '#0284c7', fillOpacity: 0.1, weight: 2, dashArray: '8 4' }}
            />
          )}
          {measure.length > 0 && (
            <Polyline positions={measure} pathOptions={{ color: '#7c3aed', dashArray: '8 6', weight: 2 }} />
          )}
          {measure.map((ll, i) => (
            <CircleMarker key={`m${i}`} center={ll} radius={6} pathOptions={{ color: '#7c3aed', fillColor: '#7c3aed', fillOpacity: 1 }} />
          ))}
        </MapContainer>

        {/* Detail Panel */}
        {selected && (() => {
          const selOp = ['tam_dung', 'dinh_chi', 'dong_cua'].includes(selected.properties.co_so_trang_thai)
            ? selected.properties.co_so_trang_thai
            : selected.properties.trang_thai
          const selPaused = ['tam_dung', 'dinh_chi', 'dong_cua'].includes(selOp)
          const qt = selected.properties.latest_qt
          return (
          <div className="absolute top-4 right-4 z-[1000] w-80 card !p-4 shadow-xl animate-slide-up">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <p className="font-bold text-stone-900 leading-tight">{selected.properties.ten}</p>
                <p className="text-xs text-stone-500 mt-0.5 truncate">{selected.properties.co_so}</p>
                <p className="text-[11px] font-mono text-sky-700 mt-1">
                  Tọa độ: {selected.geometry.coordinates[1].toFixed(6)}, {selected.geometry.coordinates[0].toFixed(6)}
                </p>
              </div>
              <button onClick={() => setSelected(null)} className="ml-2 p-1 hover:bg-stone-100 rounded-lg">
                <XMarkIcon className="h-4 w-4 text-stone-500" />
              </button>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div className="bg-stone-50 rounded-lg p-2">
                <p className="text-stone-400">Lưu lượng TK</p>
                <p className="font-semibold mt-0.5">{selected.properties.luu_luong_thiet_ke ?? '—'} m³/ngày</p>
              </div>
              <div className="bg-stone-50 rounded-lg p-2">
                <p className="text-stone-400">QCVN áp dụng</p>
                <p className="font-semibold mt-0.5">{selected.properties.qcvn_ap_dung}</p>
              </div>
            </div>
            <div className="mt-2">
              {selPaused ? (
                <span className="chip bg-stone-200 text-stone-700 font-semibold">
                  {selOp === 'dong_cua' ? '⚫ Đã đóng cửa' : selOp === 'dinh_chi' ? '🔴 Đang đình chỉ' : '⏸️ Đang tạm dừng'}
                </span>
              ) : (
                <span className={`chip ${
                  selected.properties.trang_thai_qcvn === 'DAT' ? 'chip-green' :
                  selected.properties.trang_thai_qcvn === 'CANH_BAO' ? 'chip-yellow' :
                  selected.properties.trang_thai_qcvn === 'VI_PHAM' ? 'chip-red' : 'bg-slate-100 text-slate-700'
                }`}>{selected.properties.trang_thai_qcvn === 'CHUA_QUAN_TRAC' ? 'Chưa quan trắc' : (selected.properties.trang_thai_qcvn || 'Chưa cập nhật')}</span>
              )}
            </div>
            {qt ? (
              <div className="mt-3 pt-2.5 border-t border-stone-100 text-xs">
                <p className="font-semibold text-stone-700 mb-1.5">
                  Thông số đo gần nhất {qt.thoi_gian_do ? `(${new Date(qt.thoi_gian_do).toLocaleDateString('vi-VN')})` : ''}:
                </p>
                <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                  <div className="bg-sky-50/70 rounded px-2 py-1">pH: <b>{qt.ph ?? '—'}</b></div>
                  <div className="bg-sky-50/70 rounded px-2 py-1">BOD₅: <b>{qt.bod5 ?? '—'}</b></div>
                  <div className="bg-sky-50/70 rounded px-2 py-1">COD: <b>{qt.cod ?? '—'}</b></div>
                  <div className="bg-sky-50/70 rounded px-2 py-1">TSS: <b>{qt.tss ?? '—'}</b></div>
                  <div className="bg-sky-50/70 rounded px-2 py-1 col-span-2">NH₄⁺: <b>{qt.nh4_plus ?? '—'}</b> mg/L</div>
                </div>
              </div>
            ) : (
              <p className="mt-2.5 pt-2 border-t border-stone-100 text-[11px] text-stone-400 italic">
                Chưa có dữ liệu quan trắc môi trường.
              </p>
            )}
          </div>
          )
        })()}

        {/* Map mini legend */}
        <div className="absolute bottom-6 left-4 z-[500] bg-white/95 backdrop-blur rounded-2xl px-3 py-2 shadow-md ring-1 ring-stone-200 text-xs">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-emerald-600" /><span>Đạt</span></div>
            <div className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-amber-500" /><span>CB</span></div>
            <div className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-red-600" /><span>VP</span></div>
            <div className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-amber-800" /><span>PA</span></div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MainMap
