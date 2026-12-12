import React, { useEffect, useState } from 'react'
import { Icon } from '@iconify/react'
import api from '../api/client'
import { toast } from 'react-hot-toast'
import {
  DocumentArrowDownIcon, DocumentArrowUpIcon, ArrowDownTrayIcon,
  DocumentTextIcon, GlobeAltIcon, TableCellsIcon, QrCodeIcon,
  InformationCircleIcon, CheckCircleIcon
} from '@heroicons/react/24/outline'

const ReportsHub = () => {
  const [diem, setDiem]   = useState([])
  const [loading, setLoading] = useState(false)
  const [form, setForm]   = useState({
    diem_xa_thai_id: '',
    tu_ngay: '2020-01-01',
    den_ngay: '2026-12-31',
  })
  const [layer, setLayer] = useState('diem-xa-thai')
  const [uploadStatus, setUploadStatus] = useState({})

  useEffect(() => {
    api.get('/api/diem-xa-thai').then((r) => setDiem(r.data)).catch(() => {})
  }, [])

  const baoCao = async (loai) => {
    if (form.tu_ngay && form.den_ngay && form.tu_ngay > form.den_ngay) {
      toast.error('Ngày bắt đầu không được lớn hơn ngày kết thúc')
      return
    }
    if (loai === 'pdf' && !form.diem_xa_thai_id) {
      toast.error('Vui lòng chọn 1 điểm xả cụ thể trước khi xuất Biên bản kiểm tra PDF')
      return
    }
    setLoading(true)
    try {
      const { data } = await api.post(`/api/gis/bao-cao/${loai}`, {
        ...form,
        diem_xa_thai_id: form.diem_xa_thai_id ? Number(form.diem_xa_thai_id) : null,
        loai_bao_cao: loai,
      })
      window.open(data.download_url, '_blank')
      toast.success(data.message || `Xuất ${loai.toUpperCase()} thành công!`)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Xuất báo cáo thất bại')
    } finally {
      setLoading(false)
    }
  }

  const upload = async (key, url, file) => {
    setUploadStatus((s) => ({ ...s, [key]: 'loading' }))
    const fd = new FormData()
    fd.append('file', file)
    try {
      const { data } = await api.post(url, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      toast.success(data.message || 'Import thành công!')
      setUploadStatus((s) => ({ ...s, [key]: 'done' }))
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Import thất bại')
      setUploadStatus((s) => ({ ...s, [key]: 'error' }))
    }
  }

  const UploadBtn = ({ label, url, stateKey, accept = '.xlsx,.xls,.csv' }) => (
    <label className={`block cursor-pointer rounded-xl border-2 border-dashed p-4 transition-all text-center ${
      uploadStatus[stateKey] === 'done'    ? 'border-emerald-400 bg-emerald-50 text-emerald-800' :
      uploadStatus[stateKey] === 'loading' ? 'border-sky-300 bg-sky-50 text-sky-700 cursor-wait' :
      uploadStatus[stateKey] === 'error'   ? 'border-red-300 bg-red-50 text-red-700' :
      'border-stone-200 hover:border-sky-400 hover:bg-sky-50 text-stone-600'
    }`}>
      {uploadStatus[stateKey] === 'done' ? (
        <CheckCircleIcon className="h-8 w-8 mx-auto text-emerald-600 mb-2" />
      ) : uploadStatus[stateKey] === 'loading' ? (
        <div className="animate-spin h-8 w-8 border-4 border-sky-400 border-t-transparent rounded-full mx-auto mb-2" />
      ) : (
        <DocumentArrowUpIcon className="h-8 w-8 mx-auto mb-2 opacity-60" />
      )}
      <p className="font-semibold text-sm">{label}</p>
      <p className="text-xs opacity-70 mt-0.5">{accept.replace(/\./g, '').replace(/,/g, ', ').toUpperCase()}</p>
      <input
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => e.target.files[0] && upload(stateKey, url, e.target.files[0])}
      />
    </label>
  )

  return (
    <div className="space-y-8 animate-fade-in">

      {/* Header */}
      <div>
        <h1 className="section-title flex items-center gap-2">
          <DocumentArrowDownIcon className="h-7 w-7 text-sky-700" />
          Xuất / Nhập dữ liệu
        </h1>
        <p className="section-subtitle">Nhập Excel, xuất báo cáo PDF/Excel, tải GeoJSON/Shapefile</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">

        {/* ===== EXPORT REPORTS ===== */}
        <section className="card space-y-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-sky-100 flex items-center justify-center">
              <DocumentTextIcon className="h-6 w-6 text-sky-700" />
            </div>
            <div>
              <h2 className="font-bold text-stone-900">Báo cáo Excel & Biên bản PDF</h2>
              <p className="text-xs text-stone-500">Xuất báo cáo kèm biểu đồ, chú giải và mã QR truy xuất</p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="input-group">
              <label className="label-field">Điểm xả cụ thể (PDF bắt buộc chọn)</label>
              <select className="input-field" value={form.diem_xa_thai_id}
                onChange={(e) => setForm({ ...form, diem_xa_thai_id: e.target.value })}>
                <option value="">Tất cả điểm (Excel) / Chọn điểm (PDF)</option>
                {diem.map((d) => <option key={d.id} value={d.id}>{d.id} · {d.ten_diem_xa}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="input-group">
                <label className="label-field">Từ ngày</label>
                <input type="date" className="input-field" value={form.tu_ngay}
                  onChange={(e) => setForm({ ...form, tu_ngay: e.target.value })} />
              </div>
              <div className="input-group">
                <label className="label-field">Đến ngày</label>
                <input type="date" className="input-field" value={form.den_ngay}
                  onChange={(e) => setForm({ ...form, den_ngay: e.target.value })} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => baoCao('excel')}
                disabled={loading}
                className="btn-success"
              >
                <TableCellsIcon className="h-5 w-5" />
                Xuất Excel
              </button>
              <button
                onClick={() => baoCao('pdf')}
                disabled={loading || !form.diem_xa_thai_id}
                className="btn-earth disabled:opacity-50"
              >
                <QrCodeIcon className="h-5 w-5" />
                Biên bản PDF + QR
              </button>
            </div>

            <div className="pt-2 border-t border-stone-100">
              <p className="text-xs font-semibold text-stone-500 mb-2">Tải toàn bộ</p>
              <a
                href="/api/gis/export/quan-trac"
                target="_blank"
                rel="noreferrer"
                className="btn-secondary btn-sm w-full justify-center"
              >
                <ArrowDownTrayIcon className="h-4 w-4" />
                Tải toàn bộ dữ liệu quan trắc
              </a>
            </div>
          </div>
        </section>

        {/* ===== IMPORT ===== */}
        <section className="card space-y-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-100 flex items-center justify-center">
              <DocumentArrowUpIcon className="h-6 w-6 text-emerald-700" />
            </div>
            <div>
              <h2 className="font-bold text-stone-900">Nhập dữ liệu từ Excel / CSV</h2>
              <p className="text-xs text-stone-500">Hệ thống tự đối chiếu QCVN sau khi nhập quan trắc</p>
            </div>
          </div>

          {/* Download templates */}
          <div>
            <p className="text-sm font-semibold text-stone-600 mb-2 flex items-center gap-1.5">
              <Icon icon="carbon:download" className="h-4 w-4 text-sky-600" />
              Tải mẫu file trước khi nhập
            </p>
            <div className="flex gap-2 flex-wrap">
              <a href="/api/gis/mau-file/quan-trac" className="btn-secondary btn-sm">
                <ArrowDownTrayIcon className="h-4 w-4" />
                Mẫu quan trắc (.xlsx)
              </a>
              <a href="/api/gis/mau-file/co-so" className="btn-secondary btn-sm">
                <ArrowDownTrayIcon className="h-4 w-4" />
                Mẫu cơ sở (.xlsx)
              </a>
            </div>
          </div>

          {/* Upload boxes */}
          <div className="grid grid-cols-2 gap-3">
            <UploadBtn
              label="File quan trắc"
              url="/api/gis/import/quan-trac"
              stateKey="quan_trac"
            />
            <UploadBtn
              label="File cơ sở xả thải"
              url="/api/gis/import/co-so"
              stateKey="co_so"
            />
          </div>

          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800 flex gap-2">
            <InformationCircleIcon className="h-4 w-4 flex-shrink-0 mt-0.5 text-amber-600" />
            <p>Sau khi import, hệ thống tự so sánh với QCVN 40:2011 / 14:2008 và cập nhật trạng thái Marker trên bản đồ.</p>
          </div>
        </section>
      </div>

      {/* ===== GIS EXPORT ===== */}
      <section className="card">
        <div className="flex items-center gap-3 mb-5">
          <div className="h-10 w-10 rounded-xl bg-amber-100 flex items-center justify-center">
            <GlobeAltIcon className="h-6 w-6 text-amber-700" />
          </div>
          <div>
            <h2 className="font-bold text-stone-900">Xuất dữ liệu GIS</h2>
            <p className="text-xs text-stone-500">GeoJSON, Shapefile ZIP, CSV cho từng lớp dữ liệu không gian</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          <div className="space-y-3">
            <label className="label-field">Chọn lớp dữ liệu</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { v: 'diem-xa-thai',  l: 'Điểm xả thải', icon: 'carbon:location-filled' },
                { v: 'co-so-xa-thai', l: 'Cơ sở xả thải', icon: 'carbon:enterprise' },
                { v: 'quan-huyen',    l: 'Quận/Huyện', icon: 'carbon:polygon' },
                { v: 'phuong-xa',     l: 'Phường/Xã', icon: 'carbon:grid' },
                { v: 'song-rach',     l: 'Sông rạch', icon: 'carbon:wave-direction' },
                { v: 'phan-anh',      l: 'Phản ánh', icon: 'carbon:chat' },
              ].map(({ v, l, icon }) => (
                <label key={v} className={`flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer text-sm transition-all ${
                  layer === v
                    ? 'border-sky-400 bg-sky-50 text-sky-800 font-semibold'
                    : 'border-stone-200 hover:border-stone-300 text-stone-600'
                }`}>
                  <input type="radio" name="layer" value={v} checked={layer === v} onChange={() => setLayer(v)} className="sr-only" />
                  <span className={`h-3 w-3 rounded-full border-2 flex-shrink-0 ${layer === v ? 'border-sky-500 bg-sky-500' : 'border-stone-300'}`} />
                  <Icon icon={icon} className="h-4 w-4 text-stone-500" />
                  {l}
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl bg-sky-50 border border-sky-200 p-4">
              <p className="text-sm font-semibold text-sky-900 mb-1">Lớp đang chọn</p>
              <p className="text-sky-700 font-bold">{layer.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</p>
            </div>
            <div className="grid grid-cols-1 gap-3">
              <a
                href={`/api/gis/export/geojson/${layer}`}
                target="_blank"
                rel="noreferrer"
                className="btn-primary w-full justify-center"
              >
                <GlobeAltIcon className="h-5 w-5" />
                Xuất GeoJSON
              </a>
              <a
                href={`/api/gis/export/shapefile/${layer}`}
                className="btn-earth w-full justify-center"
              >
                <ArrowDownTrayIcon className="h-5 w-5" />
                Xuất Shapefile (.zip)
              </a>
              <a
                href={`/api/gis/export/csv/${layer}`}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary w-full justify-center"
              >
                <TableCellsIcon className="h-5 w-5" />
                Xuất CSV
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ===== QUICK STATS ===== */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Định dạng xuất', value: '5+', desc: 'Excel, PDF, GeoJSON, Shapefile, CSV', color: 'text-sky-700', bg: 'bg-sky-50' },
          { label: 'Auto QCVN check', value: '✓', desc: 'Sau mỗi lần import', color: 'text-emerald-700', bg: 'bg-emerald-50' },
          { label: 'Mã QR truy xuất', value: '✓', desc: 'Trong biên bản PDF', color: 'text-amber-700', bg: 'bg-amber-50' },
          { label: 'Lớp GIS', value: '6', desc: 'Điểm xả, sông, quận...', color: 'text-sky-700', bg: 'bg-sky-50' },
        ].map((s) => (
          <div key={s.label} className={`card ${s.bg} !p-4 text-center`}>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-sm font-semibold text-stone-700 mt-1">{s.label}</p>
            <p className="text-xs text-stone-500 mt-0.5">{s.desc}</p>
          </div>
        ))}
      </section>
    </div>
  )
}

export default ReportsHub
