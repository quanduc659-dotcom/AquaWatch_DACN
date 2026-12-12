import React, { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../api/client'
import { toast } from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import {
  BellAlertIcon, ClipboardDocumentListIcon, PlusCircleIcon,
  ArrowPathIcon, CheckCircleIcon, ExclamationTriangleIcon,
  ClockIcon, UserCircleIcon
} from '@heroicons/react/24/outline'

const statusColors = {
  cho_duyet:  'chip-yellow',
  tiep_nhan:  'chip-blue',
  phan_cong:  'chip-yellow',
  xu_ly:      'chip-brown',
  dong:       'chip-green',
  tu_choi:    'chip-red',
}
const statusLabels = {
  cho_duyet:  'Chờ kiểm duyệt',
  tiep_nhan:  'Đã duyệt / Tiếp nhận',
  phan_cong:  'Đã phân công',
  xu_ly:      'Đang xử lý',
  dong:       'Hoàn tất',
  tu_choi:    'Từ chối (Tin sai)',
}
const qcvnColors = {
  DAT:      'chip-green',
  CANH_BAO: 'chip-yellow',
  VI_PHAM:  'chip-red',
}

const StaffOps = () => {
  const { user } = useAuth()
  const [alerts, setAlerts]   = useState({ quan_trac: [], phan_anh: [] })
  const [diem, setDiem]       = useState([])
  const [phanAnh, setPhanAnh] = useState([])
  const [quanTracList, setQuanTracList] = useState([])
  const [qtFilterDiem, setQtFilterDiem] = useState('')
  const [qtFilterStatus, setQtFilterStatus] = useState('ALL')
  const [qtPage, setQtPage] = useState(1)
  const qtPageSize = 10
  const [searchParams] = useSearchParams()
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState(() => searchParams.get('tab') || 'alerts')

  useEffect(() => {
    const t = searchParams.get('tab')
    if (t && ['alerts', 'nhap_qt', 'lich_su', 'phan_anh'].includes(t)) {
      setActiveTab(t)
    }
  }, [searchParams])

  const initQt = {
    diem_xa_id: '', thoi_gian_do: new Date().toISOString().slice(0, 16),
    ph: '', bod5: '', cod: '', tss: '', nh4_plus: '', ghi_chu: '',
  }
  const [qt, setQt]     = useState(initQt)
  const [saving, setSaving] = useState(false)
  const [xuLy, setXuLy] = useState({ id: '', trang_thai: 'xu_ly', ket_qua_xu_ly: '' })

  const load = async () => {
    try {
      const [a, d, p, qtRes] = await Promise.all([
        api.get('/api/canh-bao'),
        api.get('/api/diem-xa-thai'),
        api.get('/api/phan-anh'),
        api.get('/api/quan-trac'),
      ])
      setAlerts(a.data); setDiem(d.data); setPhanAnh(p.data)
      setQuanTracList(qtRes.data || [])
    } catch { toast.error('Không tải được bàn làm việc') }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const luuQT = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        ...qt,
        diem_xa_id: Number(qt.diem_xa_id),
        thoi_gian_do: new Date(qt.thoi_gian_do).toISOString(),
        ph:      qt.ph      === '' ? null : Number(qt.ph),
        bod5:    qt.bod5    === '' ? null : Number(qt.bod5),
        cod:     qt.cod     === '' ? null : Number(qt.cod),
        tss:     qt.tss     === '' ? null : Number(qt.tss),
        nh4_plus:qt.nh4_plus=== '' ? null : Number(qt.nh4_plus),
      }
      const { data } = await api.post('/api/gis/qcvn/luu-quan-trac', payload)
      toast.success(`Đã lưu · Trạng thái: ${data.trang_thai_tong}`)
      setQtFilterDiem(String(qt.diem_xa_id))
      setQtPage(1)
      setQt(initQt); load()
    } catch (err) { toast.error(err.response?.data?.detail || 'Lỗi lưu quan trắc') }
    finally { setSaving(false) }
  }

  const capNhatPA = async (e) => {
    e.preventDefault()
    try {
      await api.put(`/api/phan-anh/${xuLy.id}/trang-thai`, {
        trang_thai:     xuLy.trang_thai,
        nguoi_xu_ly_id: user.id,
        ket_qua_xu_ly:  xuLy.ket_qua_xu_ly,
      })
      toast.success('Đã cập nhật trạng thái phản ánh'); load()
    } catch { toast.error('Không cập nhật được') }
  }

  const tabs = [
    { id: 'alerts',  label: 'Cảnh báo',        icon: BellAlertIcon,            count: alerts.quan_trac.length + alerts.phan_anh.length },
    { id: 'nhap_qt', label: 'Nhập quan trắc',   icon: PlusCircleIcon,           count: null },
    { id: 'lich_su', label: 'Lịch sử Quan trắc',icon: ClipboardDocumentListIcon, count: quanTracList.length },
    { id: 'phan_anh',label: 'Kiểm duyệt & PA',  icon: ClipboardDocumentListIcon, count: phanAnh.filter(p => !['dong', 'tu_choi'].includes(p.trang_thai)).length },
  ]

  const diemMap = Object.fromEntries(diem.map((d) => [d.id, d.ten_diem_xa]))
  const filteredQT = quanTracList.filter((q) => {
    if (qtFilterDiem && String(q.diem_xa_id) !== String(qtFilterDiem)) return false
    if (qtFilterStatus !== 'ALL' && q.trang_thai_qcvn !== qtFilterStatus) return false
    return true
  })
  const qtTotalPages = Math.max(1, Math.ceil(filteredQT.length / qtPageSize))
  const paginatedQT = filteredQT.slice((qtPage - 1) * qtPageSize, qtPage * qtPageSize)

  if (loading) return (
    <div className="flex items-center justify-center h-80">
      <div className="relative mx-auto w-14 h-14">
        <div className="absolute inset-0 rounded-full border-4 border-sky-100" />
        <div className="absolute inset-0 rounded-full border-4 border-t-emerald-600 animate-spin" />
      </div>
    </div>
  )

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl shadow-xl">
        <img src="/images/staff-field.jpg" alt="" className="h-44 w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/80 to-sky-950/40 flex items-end p-6">
          <div className="text-white">
            <h1 className="text-2xl font-bold">Bàn tác nghiệp cán bộ</h1>
            <p className="text-white/80 text-sm mt-1">Cảnh báo QCVN · Nhập mẫu quan trắc · Xử lý phản ánh cộng đồng</p>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card text-center !py-4">
          <BellAlertIcon className="h-7 w-7 text-red-600 mx-auto" />
          <p className="text-2xl font-bold text-red-700 mt-1">{alerts.quan_trac.filter(x => x.trang_thai_qcvn === 'VI_PHAM').length}</p>
          <p className="text-xs text-stone-500 mt-0.5">Vi phạm cần xử lý</p>
        </div>
        <div className="card text-center !py-4">
          <ClockIcon className="h-7 w-7 text-amber-600 mx-auto" />
          <p className="text-2xl font-bold text-amber-700 mt-1">{alerts.phan_anh.length}</p>
          <p className="text-xs text-stone-500 mt-0.5">Phản ánh đang mở</p>
        </div>
        <div className="card text-center !py-4">
          <CheckCircleIcon className="h-7 w-7 text-emerald-600 mx-auto" />
          <p className="text-2xl font-bold text-emerald-700 mt-1">{diem.length}</p>
          <p className="text-xs text-stone-500 mt-0.5">Điểm xả quản lý</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-stone-200 pb-0">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`flex items-center gap-2 px-4 py-3 rounded-t-xl text-sm font-semibold transition-all border-b-2 ${
              activeTab === t.id
                ? 'border-sky-600 text-sky-700 bg-sky-50'
                : 'border-transparent text-stone-500 hover:text-stone-700 hover:bg-stone-50'
            }`}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
            {t.count !== null && t.count > 0 && (
              <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ===== ALERTS TAB ===== */}
      {activeTab === 'alerts' && (
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-red-700 flex items-center gap-2">
                <ExclamationTriangleIcon className="h-5 w-5" />
                Cảnh báo quan trắc QCVN
              </h2>
              <button onClick={load} className="p-1.5 hover:bg-stone-100 rounded-lg" title="Làm mới">
                <ArrowPathIcon className="h-4 w-4 text-stone-500" />
              </button>
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {alerts.quan_trac.map((x) => (
                <div key={x.id} className={`alert-item ${x.trang_thai_qcvn === 'VI_PHAM' ? 'alert-item-red' : 'alert-item-yellow'}`}>
                  <div className={`h-2.5 w-2.5 rounded-full mt-1 flex-shrink-0 ${x.trang_thai_qcvn === 'VI_PHAM' ? 'bg-red-500' : 'bg-amber-500'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {diemMap[x.diem_xa_id] ? `${diemMap[x.diem_xa_id]} (#${x.diem_xa_id})` : `Điểm #${x.diem_xa_id}`}
                    </p>
                    <div className="flex gap-3 text-xs text-stone-500 mt-0.5">
                      {x.cod != null && <span>COD: <b>{x.cod}</b></span>}
                      {x.bod5 != null && <span>BOD5: <b>{x.bod5}</b></span>}
                      {x.ph != null && <span>pH: <b>{x.ph}</b></span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => { setQtFilterDiem(String(x.diem_xa_id)); setQtPage(1); setActiveTab('lich_su') }}
                      className="text-[11px] font-semibold px-2 py-1 rounded bg-white border border-stone-200 hover:bg-stone-50 text-sky-700"
                    >
                      Xem mẫu
                    </button>
                    <button
                      type="button"
                      onClick={() => { setQt({ ...initQt, diem_xa_id: String(x.diem_xa_id) }); setActiveTab('nhap_qt') }}
                      className="text-[11px] font-semibold px-2 py-1 rounded bg-white border border-stone-200 hover:bg-stone-50 text-emerald-700"
                    >
                      Tái kiểm
                    </button>
                    <span className={`chip ${qcvnColors[x.trang_thai_qcvn] || 'chip-blue'}`}>
                      {x.trang_thai_qcvn}
                    </span>
                  </div>
                </div>
              ))}
              {!alerts.quan_trac.length && (
                <div className="text-center py-8 text-stone-400">
                  <CheckCircleIcon className="h-10 w-10 mx-auto text-emerald-300 mb-2" />
                  <p className="text-sm">Không có cảnh báo nào!</p>
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-amber-800 flex items-center gap-2">
                <ClipboardDocumentListIcon className="h-5 w-5" />
                Phản ánh đang mở
              </h2>
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {alerts.phan_anh.map((x) => (
                <div key={x.id} className="alert-item alert-item-blue">
                  <UserCircleIcon className="h-5 w-5 text-sky-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">#{x.id} · {x.ten_nguoi_gui}</p>
                    <p className="text-xs text-stone-500 truncate">{x.loai_phan_anh}</p>
                  </div>
                  <span className={`chip flex-shrink-0 ${statusColors[x.trang_thai] || 'chip-blue'}`}>
                    {statusLabels[x.trang_thai] || x.trang_thai}
                  </span>
                </div>
              ))}
              {!alerts.phan_anh.length && (
                <div className="text-center py-8 text-stone-400">
                  <CheckCircleIcon className="h-10 w-10 mx-auto text-emerald-300 mb-2" />
                  <p className="text-sm">Không có phản ánh mở!</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===== NHẬP QUAN TRẮC TAB ===== */}
      {activeTab === 'nhap_qt' && (
        <form onSubmit={luuQT} className="card space-y-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-100 flex items-center justify-center">
              <PlusCircleIcon className="h-6 w-6 text-emerald-700" />
            </div>
            <div>
              <h2 className="font-bold text-stone-900">Nhật ký quan trắc</h2>
              <p className="text-xs text-stone-500">Hệ thống tự động đối chiếu QCVN 40:2011 / 14:2008 sau khi lưu</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="input-group">
              <label className="label-field">Điểm xả <span className="text-red-500">*</span></label>
              <select className="input-field" value={qt.diem_xa_id} onChange={(e) => setQt({ ...qt, diem_xa_id: e.target.value })} required>
                <option value="">— Chọn điểm xả —</option>
                {diem.map((d) => <option key={d.id} value={d.id}>{d.id} · {d.ten_diem_xa}</option>)}
              </select>
            </div>
            <div className="input-group">
              <label className="label-field">Thời gian đo <span className="text-red-500">*</span></label>
              <input type="datetime-local" className="input-field" value={qt.thoi_gian_do}
                onChange={(e) => setQt({ ...qt, thoi_gian_do: e.target.value })} required />
            </div>
          </div>

          <div>
            <p className="label-field mb-3">Chỉ số môi trường (mg/L hoặc đơn vị tương ứng)</p>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {[
                { key: 'ph',      label: 'pH',        hint: '5.5–9', unit: '' },
                { key: 'bod5',    label: 'BOD₅',      hint: 'mg/L',  unit: 'mg/L' },
                { key: 'cod',     label: 'COD',       hint: 'mg/L',  unit: 'mg/L' },
                { key: 'tss',     label: 'TSS',       hint: 'mg/L',  unit: 'mg/L' },
                { key: 'nh4_plus',label: 'NH₄⁺ (N)', hint: 'mg/L',  unit: 'mg/L' },
              ].map(({ key, label, hint, unit }) => (
                <div key={key} className="input-group">
                  <label className="label-field">{label}</label>
                  <input
                    type="number" step="0.01" min="0"
                    className="input-field !text-sm"
                    placeholder={hint}
                    value={qt[key]}
                    onChange={(e) => setQt({ ...qt, [key]: e.target.value })}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="input-group">
            <label className="label-field">Ghi chú</label>
            <textarea
              className="input-field !h-20 resize-none"
              placeholder="Điều kiện thời tiết, quan sát thực địa..."
              value={qt.ghi_chu}
              onChange={(e) => setQt({ ...qt, ghi_chu: e.target.value })}
            />
          </div>

          <div className="flex gap-3">
            <button type="submit" disabled={saving} className="btn-success flex-1">
              {saving ? 'Đang lưu...' : 'Lưu & đối chiếu QCVN'}
            </button>
            <button type="button" className="btn-secondary" onClick={() => setQt(initQt)}>Xóa form</button>
          </div>

          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800">
            <p className="font-semibold mb-1">Tự động sau khi lưu</p>
            <p>Hệ thống sẽ so sánh với ngưỡng QCVN, cập nhật trạng thái Marker trên bản đồ và gửi thông báo in-app nếu vượt ngưỡng.</p>
          </div>
        </form>
      )}

      {/* ===== LỊCH SỬ QUAN TRẮC TAB ===== */}
      {activeTab === 'lich_su' && (
        <div className="card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-stone-900 text-base">Lịch sử &amp; Thông số Quan trắc Môi trường ({filteredQT.length})</h2>
              <p className="text-xs text-stone-500">Sắp xếp mới nhất lên đầu · Theo dõi chi tiết pH, BOD₅, COD, TSS, NH₄⁺ của từng điểm xả</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                className="input-field !py-1.5 !px-3 !text-xs !w-auto bg-white"
                value={qtFilterDiem}
                onChange={(e) => { setQtFilterDiem(e.target.value); setQtPage(1) }}
              >
                <option value="">Tất cả điểm xả ({diem.length})</option>
                {diem.map((d) => (
                  <option key={d.id} value={d.id}>#{d.id} · {d.ten_diem_xa}</option>
                ))}
              </select>
              <select
                className="input-field !py-1.5 !px-3 !text-xs !w-auto bg-white"
                value={qtFilterStatus}
                onChange={(e) => { setQtFilterStatus(e.target.value); setQtPage(1) }}
              >
                <option value="ALL">Mọi trạng thái QCVN</option>
                <option value="DAT">🟢 Đạt chuẩn (DAT)</option>
                <option value="CANH_BAO">🟡 Cảnh báo (CANH_BAO)</option>
                <option value="VI_PHAM">🔴 Vi phạm (VI_PHAM)</option>
              </select>
              <button onClick={load} className="btn-secondary btn-sm">
                <ArrowPathIcon className="h-4 w-4" /> Làm mới
              </button>
            </div>
          </div>

          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Điểm xả thải</th>
                  <th>Thời gian đo</th>
                  <th>pH</th>
                  <th>BOD₅</th>
                  <th>COD</th>
                  <th>TSS</th>
                  <th>NH₄⁺</th>
                  <th>Đánh giá QCVN</th>
                  <th>Ghi chú</th>
                </tr>
              </thead>
              <tbody>
                {paginatedQT.map((q) => (
                  <tr key={q.id}>
                    <td className="font-mono text-xs text-stone-500">#{q.id}</td>
                    <td className="font-medium text-stone-900 max-w-[200px] truncate" title={diemMap[q.diem_xa_id] || ''}>
                      {diemMap[q.diem_xa_id] || `Điểm #${q.diem_xa_id}`}
                    </td>
                    <td className="text-xs text-stone-600 whitespace-nowrap">
                      {q.thoi_gian_do ? new Date(q.thoi_gian_do).toLocaleString('vi-VN') : '—'}
                    </td>
                    <td className="font-mono text-xs">{q.ph ?? '—'}</td>
                    <td className="font-mono text-xs">{q.bod5 ?? '—'}</td>
                    <td className="font-mono text-xs">{q.cod ?? '—'}</td>
                    <td className="font-mono text-xs">{q.tss ?? '—'}</td>
                    <td className="font-mono text-xs">{q.nh4_plus ?? '—'}</td>
                    <td>
                      <span className={`chip ${qcvnColors[q.trang_thai_qcvn] || 'chip-blue'}`}>
                        {q.trang_thai_qcvn || '—'}
                      </span>
                    </td>
                    <td className="text-xs text-stone-500 max-w-[180px] truncate" title={q.ghi_chu || ''}>
                      {q.ghi_chu || '—'}
                    </td>
                  </tr>
                ))}
                {!paginatedQT.length && (
                  <tr>
                    <td colSpan={10} className="text-center py-8 text-stone-400">Chưa có dữ liệu quan trắc phù hợp.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {filteredQT.length > 0 && (
            <div className="flex items-center justify-between pt-2 border-t border-stone-100 text-xs text-stone-600">
              <span>Hiển thị {(qtPage - 1) * qtPageSize + 1}–{Math.min(filteredQT.length, qtPage * qtPageSize)} / {filteredQT.length} mẫu</span>
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={() => setQtPage((p) => Math.max(1, p - 1))} disabled={qtPage <= 1} className="px-2.5 py-1 rounded border border-stone-200 bg-white disabled:opacity-40">Trước</button>
                <span className="font-semibold px-2">Trang {qtPage} / {qtTotalPages}</span>
                <button type="button" onClick={() => setQtPage((p) => Math.min(qtTotalPages, p + 1))} disabled={qtPage >= qtTotalPages} className="px-2.5 py-1 rounded border border-stone-200 bg-white disabled:opacity-40">Sau</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===== WORKFLOW PHẢN ÁNH TAB ===== */}
      {activeTab === 'phan_anh' && (
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="card overflow-x-auto">
            <h2 className="font-bold mb-4 flex items-center gap-2">
              <ClipboardDocumentListIcon className="h-5 w-5 text-sky-700" />
              Danh sách phản ánh
            </h2>
            <table className="data-table">
              <thead>
                <tr><th>#</th><th>Người gửi</th><th>Loại</th><th>Trạng thái</th></tr>
              </thead>
              <tbody>
                {phanAnh.map((p) => (
                  <tr key={p.id} className={`cursor-pointer ${xuLy.id === String(p.id) ? 'bg-sky-50' : ''}`} onClick={() => setXuLy({ id: String(p.id), trang_thai: p.trang_thai, ket_qua_xu_ly: p.ket_qua_xu_ly || '' })}>
                    <td className="font-mono text-stone-500">#{p.id}</td>
                    <td className="font-medium">{p.ten_nguoi_gui}</td>
                    <td className="text-stone-600 text-xs">{p.loai_phan_anh}</td>
                    <td><span className={`chip ${statusColors[p.trang_thai] || 'chip-blue'}`}>{statusLabels[p.trang_thai] || p.trang_thai}</span></td>
                  </tr>
                ))}
                {!phanAnh.length && (
                  <tr><td colSpan={4} className="text-center py-8 text-stone-400">Không có phản ánh</td></tr>
                )}
              </tbody>
            </table>
          </div>

          <form onSubmit={capNhatPA} className="card space-y-4">
            <h2 className="font-bold flex items-center gap-2">
              <ArrowPathIcon className="h-5 w-5 text-emerald-700" />
              Kiểm duyệt &amp; Cập nhật trạng thái phản ánh
            </h2>
            <div className="input-group">
              <label className="label-field">Chọn phản ánh <span className="text-red-500">*</span></label>
              <select className="input-field" value={xuLy.id} onChange={(e) => {
                const found = phanAnh.find(x => String(x.id) === e.target.value)
                setXuLy({ id: e.target.value, trang_thai: found?.trang_thai || 'tiep_nhan', ket_qua_xu_ly: found?.ket_qua_xu_ly || '' })
              }} required>
                <option value="">— Chọn phản ánh —</option>
                {phanAnh.map((p) => (
                  <option key={p.id} value={p.id}>#{p.id} · {p.ten_nguoi_gui} · {statusLabels[p.trang_thai] || p.trang_thai}</option>
                ))}
              </select>
            </div>
            {xuLy.id && (() => {
              const sel = phanAnh.find(x => String(x.id) === xuLy.id)
              if (!sel) return null
              return (
                <div className="rounded-xl bg-stone-50 border border-stone-200 p-3 text-xs space-y-1.5">
                  <p className="font-semibold text-stone-800">Nội dung phản ánh #{sel.id}:</p>
                  <p className="text-stone-700">{sel.noi_dung}</p>
                  <p className="text-stone-600">
                    <b>Địa chỉ:</b> {sel.dia_chi || 'Chưa cung cấp địa chỉ cụ thể'}
                  </p>
                  {sel.lat != null && sel.lon != null && (
                    <p className="font-mono text-sky-800">
                      <b>Tọa độ GPS:</b> {sel.lat.toFixed(6)}, {sel.lon.toFixed(6)}{' '}
                      <a
                        href={`https://www.google.com/maps?q=${sel.lat},${sel.lon}`}
                        target="_blank"
                        rel="noreferrer"
                        className="underline text-sky-600 ml-1"
                      >
                        (Mở Google Maps)
                      </a>
                    </p>
                  )}
                  {sel.hinh_anh && sel.hinh_anh.length > 0 && (
                    <div className="flex gap-2 pt-1 overflow-x-auto">
                      {sel.hinh_anh.map((url, idx) => (
                        <img key={idx} src={url} alt="Bằng chứng" className="h-14 w-20 object-cover rounded border border-stone-200 cursor-pointer" onClick={() => window.open(url, '_blank')} />
                      ))}
                    </div>
                  )}
                </div>
              )
            })()}
            <div className="input-group">
              <label className="label-field">Trạng thái kiểm duyệt &amp; xử lý</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { v: 'cho_duyet', l: 'Chờ kiểm duyệt',      cls: 'border-amber-300 bg-amber-50 text-amber-800' },
                  { v: 'tiep_nhan', l: 'Duyệt & Tiếp nhận',   cls: 'border-sky-300 bg-sky-50 text-sky-800' },
                  { v: 'phan_cong', l: 'Phân công',           cls: 'border-amber-300 bg-amber-50 text-amber-800' },
                  { v: 'xu_ly',     l: 'Đang xử lý',          cls: 'border-orange-300 bg-orange-50 text-orange-800' },
                  { v: 'dong',      l: 'Đóng hồ sơ',          cls: 'border-emerald-300 bg-emerald-50 text-emerald-800' },
                  { v: 'tu_choi',   l: 'Từ chối (Tin sai)',   cls: 'border-red-300 bg-red-50 text-red-800' },
                ].map(({ v, l, cls }) => (
                  <label key={v} className={`flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer text-sm font-medium transition-all ${xuLy.trang_thai === v ? cls : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'}`}>
                    <input type="radio" name="trang_thai" value={v} checked={xuLy.trang_thai === v} onChange={(e) => setXuLy({ ...xuLy, trang_thai: e.target.value })} className="sr-only" />
                    <span className={`h-3 w-3 rounded-full border-2 ${xuLy.trang_thai === v ? 'border-current bg-current' : 'border-stone-300'}`} />
                    {l}
                  </label>
                ))}
              </div>
            </div>
            <div className="input-group">
              <label className="label-field">Kết quả xử lý</label>
              <textarea
                className="input-field !h-24 resize-none"
                placeholder="Mô tả kết quả, biện pháp đã thực hiện..."
                value={xuLy.ket_qua_xu_ly}
                onChange={(e) => setXuLy({ ...xuLy, ket_qua_xu_ly: e.target.value })}
              />
            </div>
            <button type="submit" className="btn-earth w-full">
              Cập nhật trạng thái
            </button>
          </form>
        </div>
      )}
    </div>
  )
}

export default StaffOps
