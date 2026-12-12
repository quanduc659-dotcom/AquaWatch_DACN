import React, { useState } from 'react'
import { Icon } from '@iconify/react'
import {
  BookOpenIcon, CalculatorIcon, ScaleIcon, SparklesIcon,
  CheckCircleIcon, ExclamationTriangleIcon, InformationCircleIcon,
  DocumentTextIcon, ArrowDownTrayIcon
} from '@heroicons/react/24/outline'

const Knowledge = () => {
  const [refPage, setRefPage] = useState(1)
  const refPageSize = 5

  // Máy tính tương tác đối chiếu QCVN 40:2011
  const [calcInput, setCalcInput] = useState({
    cot: 'B',
    luuLuongThai: 1200,      // F (m3/ngày)
    luuLuongSong: 60,        // Q (m3/s)
    ph: 7.2,
    bod5: 45,
    cod: 110,
    tss: 80,
    nh4: 8,
  })

  // Bảng C chuẩn QCVN 40:2011
  const standardC = {
    A: { bod5: 30, cod: 75,  tss: 50,  nh4: 5,  phMin: 6.0, phMax: 9.0 },
    B: { bod5: 50, cod: 150, tss: 100, nh4: 10, phMin: 5.5, phMax: 9.0 }
  }

  // Tính Kq theo Q (m3/s)
  const getKq = (q) => {
    if (q <= 50) return 0.9
    if (q <= 200) return 1.0
    if (q <= 500) return 1.1
    return 1.2
  }

  // Tính Kf theo F (m3/ngày)
  const getKf = (f) => {
    if (f <= 50) return 1.2
    if (f <= 500) return 1.1
    if (f <= 5000) return 1.0
    return 0.9
  }

  const kq = getKq(calcInput.luuLuongSong)
  const kf = getKf(calcInput.luuLuongThai)
  const cotStd = standardC[calcInput.cot]

  // Cmax = C * Kq * Kf
  const cmax = {
    bod5: cotStd.bod5 * kq * kf,
    cod:  cotStd.cod  * kq * kf,
    tss:  cotStd.tss  * kq * kf,
    nh4:  cotStd.nh4  * kq * kf,
    phMin: cotStd.phMin,
    phMax: cotStd.phMax,
  }

  // Kiểm tra vi phạm
  const checkParam = (val, maxVal) => {
    if (val > maxVal) return { status: 'VI_PHAM', label: 'Vượt quy chuẩn', color: 'text-red-600 bg-red-50' }
    if (val >= maxVal * 0.8) return { status: 'CANH_BAO', label: 'Cận ngưỡng (≥80%)', color: 'text-amber-700 bg-amber-50' }
    return { status: 'DAT', label: 'Đạt chuẩn', color: 'text-emerald-700 bg-emerald-50' }
  }

  const getKqReason = (q) => {
    if (q <= 50) return 'Q ≤ 50 m³/s'
    if (q <= 200) return '50 < Q ≤ 200 m³/s'
    if (q <= 500) return '200 < Q ≤ 500 m³/s'
    return 'Q > 500 m³/s'
  }

  const getKfReason = (f) => {
    if (f <= 50) return 'F ≤ 50 m³/ngày'
    if (f <= 500) return '50 < F ≤ 500 m³/ngày'
    if (f <= 5000) return '500 < F ≤ 5.000 m³/ngày'
    return 'F > 5.000 m³/ngày'
  }

  const qcvnRefRows = [
    { nhom: 'QCVN 40:2011 (Cột A/B)', chi_tieu: 'pH', don_vi: '-', cotA: '6.0 – 9.0', cotB: '5.5 – 9.0', ghi_chu: 'Không nhân hệ số Kq, Kf' },
    { nhom: 'QCVN 40:2011 (Cột A/B)', chi_tieu: 'BOD₅ (20°C)', don_vi: 'mg/L', cotA: '30', cotB: '50', ghi_chu: 'Cmax = C × Kq × Kf' },
    { nhom: 'QCVN 40:2011 (Cột A/B)', chi_tieu: 'COD', don_vi: 'mg/L', cotA: '75', cotB: '150', ghi_chu: 'Cmax = C × Kq × Kf' },
    { nhom: 'QCVN 40:2011 (Cột A/B)', chi_tieu: 'TSS (Chất rắn lơ lửng)', don_vi: 'mg/L', cotA: '50', cotB: '100', ghi_chu: 'Cmax = C × Kq × Kf' },
    { nhom: 'QCVN 40:2011 (Cột A/B)', chi_tieu: 'Amoni (NH₄⁺ tính theo N)', don_vi: 'mg/L', cotA: '5', cotB: '10', ghi_chu: 'Cmax = C × Kq × Kf' },
    { nhom: 'Bảng 2 — Hệ số Kq (Lưu lượng sông Q)', chi_tieu: 'Q ≤ 50 m³/s', don_vi: 'Hệ số', cotA: 'Kq = 0.9', cotB: 'Kq = 0.9', ghi_chu: 'Nguồn tiếp nhận nhỏ, tự làm sạch thấp' },
    { nhom: 'Bảng 2 — Hệ số Kq (Lưu lượng sông Q)', chi_tieu: '50 < Q ≤ 200 m³/s', don_vi: 'Hệ số', cotA: 'Kq = 1.0', cotB: 'Kq = 1.0', ghi_chu: 'Nguồn tiếp nhận trung bình' },
    { nhom: 'Bảng 2 — Hệ số Kq (Lưu lượng sông Q)', chi_tieu: '200 < Q ≤ 500 m³/s', don_vi: 'Hệ số', cotA: 'Kq = 1.1', cotB: 'Kq = 1.1', ghi_chu: 'Nguồn tiếp nhận khá lớn' },
    { nhom: 'Bảng 2 — Hệ số Kq (Lưu lượng sông Q)', chi_tieu: 'Q > 500 m³/s', don_vi: 'Hệ số', cotA: 'Kq = 1.2', cotB: 'Kq = 1.2', ghi_chu: 'Sông lớn (VD: Sông Sài Gòn, Đồng Nai)' },
    { nhom: 'Bảng 3 — Hệ số Kf (Lưu lượng thải F)', chi_tieu: 'F ≤ 50 m³/ngày', don_vi: 'Hệ số', cotA: 'Kf = 1.2', cotB: 'Kf = 1.2', ghi_chu: 'Cơ sở xả thải quy mô nhỏ' },
    { nhom: 'Bảng 3 — Hệ số Kf (Lưu lượng thải F)', chi_tieu: '50 < F ≤ 500 m³/ngày', don_vi: 'Hệ số', cotA: 'Kf = 1.1', cotB: 'Kf = 1.1', ghi_chu: 'Cơ sở xả thải quy mô vừa' },
    { nhom: 'Bảng 3 — Hệ số Kf (Lưu lượng thải F)', chi_tieu: '500 < F ≤ 5.000 m³/ngày', don_vi: 'Hệ số', cotA: 'Kf = 1.0', cotB: 'Kf = 1.0', ghi_chu: 'Cơ sở / KCN quy mô lớn' },
    { nhom: 'Bảng 3 — Hệ số Kf (Lưu lượng thải F)', chi_tieu: 'F > 5.000 m³/ngày', don_vi: 'Hệ số', cotA: 'Kf = 0.9', cotB: 'Kf = 0.9', ghi_chu: 'Siết chặt ngưỡng do lưu lượng thải rất lớn' },
    { nhom: 'QCVN 14:2008 (Nước thải sinh hoạt)', chi_tieu: 'pH / BOD₅ / TSS / NH₄⁺', don_vi: 'mg/L', cotA: '5-9 / 30 / 50 / 5', cotB: '5-9 / 50 / 100 / 10', ghi_chu: 'Không nhân hệ số Kq, Kf' },
  ]
  const refTotalPages = Math.max(1, Math.ceil(qcvnRefRows.length / refPageSize))
  const paginatedRefRows = qcvnRefRows.slice((refPage - 1) * refPageSize, refPage * refPageSize)

  const checkPH = (val, min, max) => {
    if (val < min || val > max) return { status: 'VI_PHAM', label: 'Nằm ngoài dải', color: 'text-red-600 bg-red-50' }
    return { status: 'DAT', label: 'Đạt chuẩn', color: 'text-emerald-700 bg-emerald-50' }
  }

  const resBOD = checkParam(calcInput.bod5, cmax.bod5)
  const resCOD = checkParam(calcInput.cod, cmax.cod)
  const resTSS = checkParam(calcInput.tss, cmax.tss)
  const resNH4 = checkParam(calcInput.nh4, cmax.nh4)
  const resPH  = checkPH(calcInput.ph, cmax.phMin, cmax.phMax)

  const isAnyViolation = [resBOD, resCOD, resTSS, resNH4, resPH].some(r => r.status === 'VI_PHAM')
  const isAnyWarning = [resBOD, resCOD, resTSS, resNH4, resPH].some(r => r.status === 'CANH_BAO')
  const overallResult = isAnyViolation
    ? { text: 'VI PHẠM QUY CHUẨN MÔI TRƯỜNG', cls: 'chip-red' }
    : isAnyWarning
    ? { text: 'NGƯỠNG CẢNH BÁO NGUY CƠ', cls: 'chip-yellow' }
    : { text: 'ĐẠT QUY CHUẨN XẢ THẢI CHO PHÉP', cls: 'chip-green' }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Banner */}
      <div className="page-hero min-h-[200px] flex items-end p-6 md:p-8">
        <img
          src="/images/hero-saigon-river.jpg"
          alt="Kiến thức môi trường TP.HCM"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="page-hero-overlay" />
        <div className="relative z-10 text-white max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/25 border border-sky-400/30 text-sky-200 text-xs font-semibold uppercase tracking-wider mb-2">
            <BookOpenIcon className="h-4 w-4 text-sky-300" />
            Cơ Sở Pháp Lý & Khoa Học Môi Trường
          </span>
          <h1 className="text-2xl md:text-3xl font-bold leading-tight">
            Hệ Thống Quy Chuẩn Kỹ Thuật Quốc Gia (QCVN)
          </h1>
          <p className="text-white/85 text-xs md:text-sm mt-1">
            QCVN 40:2011/BTNMT, QCVN 14:2008/BTNMT, công thức đối sánh tự động và thuật toán phân tích không gian Web GIS.
          </p>
        </div>
      </div>

      {/* INTERACTIVE CALCULATOR (Công cụ siêu trực quan) */}
      <section className="card border-2 border-sky-200 bg-gradient-to-br from-white via-sky-50/20 to-emerald-50/20 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200 pb-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-sky-600 flex items-center justify-center text-white shadow">
              <CalculatorIcon className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-stone-900">
                Công Cụ Đối Soát Nồng Độ Tối Đa Cho Phép (Cmax Calculator)
              </h2>
              <p className="text-xs text-stone-500">
                Mô phỏng thuật toán Backend tự động tính theo công thức: <b>Cmax = C × Kq × Kf</b>
              </p>
            </div>
          </div>
          <span className={`chip !px-3 !py-1 font-bold ${overallResult.cls}`}>
            {overallResult.text}
          </span>
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
          <div className="input-group">
            <label className="label-field">Mục tiêu quy chuẩn</label>
            <select
              className="input-field"
              value={calcInput.cot}
              onChange={(e) => setCalcInput({ ...calcInput, cot: e.target.value })}
            >
              <option value="A">Cột A - Nguồn nước dùng cho mục đích cấp nước sinh hoạt</option>
              <option value="B">Cột B - Nguồn nước không dùng cho mục đích cấp nước sinh hoạt</option>
            </select>
          </div>

          <div className="input-group">
            <label className="label-field">Lưu lượng xả thải F (m³/ngày)</label>
            <input
              type="number"
              className="input-field"
              value={calcInput.luuLuongThai}
              onChange={(e) => setCalcInput({ ...calcInput, luuLuongThai: Number(e.target.value) })}
            />
            <p className="text-[11px] text-stone-500">
              → Hệ số Kf = <b>{kf}</b>
            </p>
          </div>

          <div className="input-group">
            <label className="label-field">Lưu lượng dòng sông tiếp nhận Q (m³/s)</label>
            <input
              type="number"
              className="input-field"
              value={calcInput.luuLuongSong}
              onChange={(e) => setCalcInput({ ...calcInput, luuLuongSong: Number(e.target.value) })}
            />
            <p className="text-[11px] text-stone-500">
              → Hệ số Kq = <b>{kq}</b> (Hệ số tích hợp: Kq × Kf = <b>{(kq * kf).toFixed(2)}</b>)
            </p>
          </div>
        </div>

        {/* Căn cứ tính toán công khai */}
        <div className="mt-4 p-3 rounded-xl bg-sky-50/80 border border-sky-200 text-xs text-stone-700 space-y-1">
          <p className="font-bold text-sky-900">Căn cứ đối soát theo QCVN 40:2011/BTNMT (Cột {calcInput.cot}):</p>
          <p>
            • <b>Kq = {kq}</b> (do {getKqReason(calcInput.luuLuongSong)}) · <b>Kf = {kf}</b> (do {getKfReason(calcInput.luuLuongThai)}) → Tích hệ số: <b>Kq × Kf = {(kq * kf).toFixed(2)}</b>
          </p>
          <p className="text-stone-600">
            • Quy tắc đánh giá: <b>Đạt chuẩn</b> khi Giá trị đo &lt; 80% Cmax · <b>Cận ngưỡng (Cảnh báo)</b> khi 80% ≤ Đo ≤ 100% Cmax · <b>Vượt quy chuẩn (Vi phạm)</b> khi Đo &gt; Cmax (hoặc pH ngoài [{cotStd.phMin} – {cotStd.phMax}]).
          </p>
        </div>

        {/* Dynamic Comparison Table */}
        <div className="mt-4 table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Thông số ô nhiễm</th>
                <th>Giá trị đo thực tế</th>
                <th>C gốc (Cột {calcInput.cot})</th>
                <th>Ngưỡng tối đa Cmax</th>
                <th>Công thức &amp; Tỷ lệ so với Cmax</th>
                <th>Đánh giá kiểm tra</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="font-semibold">Độ pH</td>
                <td>
                  <input
                    type="number"
                    step="0.1"
                    className="w-20 px-2 py-1 text-xs border rounded bg-white"
                    value={calcInput.ph}
                    onChange={(e) => setCalcInput({ ...calcInput, ph: Number(e.target.value) })}
                  />
                </td>
                <td>{cotStd.phMin} – {cotStd.phMax}</td>
                <td className="font-mono font-bold text-sky-800">{cotStd.phMin} – {cotStd.phMax}</td>
                <td className="text-xs text-stone-500">pH không nhân Kq, Kf</td>
                <td><span className={`chip ${resPH.color}`}>{resPH.label}</span></td>
              </tr>
              <tr>
                <td className="font-semibold">BOD₅ (20°C, mg/L)</td>
                <td>
                  <input
                    type="number"
                    className="w-20 px-2 py-1 text-xs border rounded bg-white"
                    value={calcInput.bod5}
                    onChange={(e) => setCalcInput({ ...calcInput, bod5: Number(e.target.value) })}
                  />
                </td>
                <td>{cotStd.bod5}</td>
                <td className="font-mono font-bold text-sky-800">{cmax.bod5.toFixed(1)} mg/L</td>
                <td className="text-xs font-mono text-stone-600">{cotStd.bod5} × {kq} × {kf} = {cmax.bod5.toFixed(1)} ({((calcInput.bod5 / cmax.bod5) * 100).toFixed(0)}%)</td>
                <td><span className={`chip ${resBOD.color}`}>{resBOD.label}</span></td>
              </tr>
              <tr>
                <td className="font-semibold">COD (mg/L)</td>
                <td>
                  <input
                    type="number"
                    className="w-20 px-2 py-1 text-xs border rounded bg-white"
                    value={calcInput.cod}
                    onChange={(e) => setCalcInput({ ...calcInput, cod: Number(e.target.value) })}
                  />
                </td>
                <td>{cotStd.cod}</td>
                <td className="font-mono font-bold text-sky-800">{cmax.cod.toFixed(1)} mg/L</td>
                <td className="text-xs font-mono text-stone-600">{cotStd.cod} × {kq} × {kf} = {cmax.cod.toFixed(1)} ({((calcInput.cod / cmax.cod) * 100).toFixed(0)}%)</td>
                <td><span className={`chip ${resCOD.color}`}>{resCOD.label}</span></td>
              </tr>
              <tr>
                <td className="font-semibold">Tổng chất rắn lơ lửng TSS (mg/L)</td>
                <td>
                  <input
                    type="number"
                    className="w-20 px-2 py-1 text-xs border rounded bg-white"
                    value={calcInput.tss}
                    onChange={(e) => setCalcInput({ ...calcInput, tss: Number(e.target.value) })}
                  />
                </td>
                <td>{cotStd.tss}</td>
                <td className="font-mono font-bold text-sky-800">{cmax.tss.toFixed(1)} mg/L</td>
                <td className="text-xs font-mono text-stone-600">{cotStd.tss} × {kq} × {kf} = {cmax.tss.toFixed(1)} ({((calcInput.tss / cmax.tss) * 100).toFixed(0)}%)</td>
                <td><span className={`chip ${resTSS.color}`}>{resTSS.label}</span></td>
              </tr>
              <tr>
                <td className="font-semibold">Amoni NH₄⁺ tính theo N (mg/L)</td>
                <td>
                  <input
                    type="number"
                    step="0.1"
                    className="w-20 px-2 py-1 text-xs border rounded bg-white"
                    value={calcInput.nh4}
                    onChange={(e) => setCalcInput({ ...calcInput, nh4: Number(e.target.value) })}
                  />
                </td>
                <td>{cotStd.nh4}</td>
                <td className="font-mono font-bold text-sky-800">{cmax.nh4.toFixed(2)} mg/L</td>
                <td className="text-xs font-mono text-stone-600">{cotStd.nh4} × {kq} × {kf} = {cmax.nh4.toFixed(2)} ({((calcInput.nh4 / cmax.nh4) * 100).toFixed(0)}%)</td>
                <td><span className={`chip ${resNH4.color}`}>{resNH4.label}</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* BẢNG TRA CỨU CHỈ TIÊU QCVN & HỆ SỐ Kq, Kf (CÓ PHÂN TRANG) */}
      <section className="card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-stone-900 text-lg">
              Bảng Tra Cứu Chuẩn QCVN 40:2011, QCVN 14:2008 &amp; Hệ Số Kq, Kf
            </h3>
            <p className="text-xs text-stone-500">
              Căn cứ pháp lý dùng để tính ngưỡng Cmax khi kiểm tra nước thải công nghiệp và sinh hoạt
            </p>
          </div>
          <span className="text-xs text-stone-500">Tổng {qcvnRefRows.length} quy định</span>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nhóm quy chuẩn / Bảng tra</th>
                <th>Chỉ tiêu / Điều kiện</th>
                <th>Đơn vị</th>
                <th>Cột A</th>
                <th>Cột B</th>
                <th>Ghi chú áp dụng</th>
              </tr>
            </thead>
            <tbody>
              {paginatedRefRows.map((row, idx) => (
                <tr key={idx}>
                  <td className="text-xs font-semibold text-sky-800">{row.nhom}</td>
                  <td className="font-medium text-stone-900">{row.chi_tieu}</td>
                  <td className="text-xs text-stone-500">{row.don_vi}</td>
                  <td className="font-mono text-xs font-semibold text-emerald-700">{row.cotA}</td>
                  <td className="font-mono text-xs font-semibold text-amber-700">{row.cotB}</td>
                  <td className="text-xs text-stone-600">{row.ghi_chu}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between pt-2 border-t border-stone-100 text-xs text-stone-600">
          <span>Hiển thị {(refPage - 1) * refPageSize + 1}–{Math.min(qcvnRefRows.length, refPage * refPageSize)} / {qcvnRefRows.length} mục</span>
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={() => setRefPage((p) => Math.max(1, p - 1))} disabled={refPage <= 1} className="px-2.5 py-1 rounded border border-stone-200 bg-white disabled:opacity-40">Trước</button>
            <span className="font-semibold px-2">Trang {refPage} / {refTotalPages}</span>
            <button type="button" onClick={() => setRefPage((p) => Math.min(refTotalPages, p + 1))} disabled={refPage >= refTotalPages} className="px-2.5 py-1 rounded border border-stone-200 bg-white disabled:opacity-40">Sau</button>
          </div>
        </div>
      </section>

      {/* STANDARD DETAILS (QCVN 40 & 14) */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* QCVN 40 */}
        <div className="card space-y-3">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-sky-100 text-sky-800 font-bold text-sm">40</span>
            <h3 className="font-bold text-stone-900 text-lg">QCVN 40:2011/BTNMT</h3>
          </div>
          <p className="text-xs font-semibold text-sky-800 uppercase tracking-wide">
            Quy chuẩn kỹ thuật quốc gia về nước thải công nghiệp
          </p>
          <p className="text-sm text-stone-600 leading-relaxed">
            Áp dụng đối với mọi tổ chức, cá nhân liên quan đến hoạt động xả nước thải công nghiệp vào nguồn tiếp nhận nước thải (sông Sài Gòn, sông Đồng Nai, hệ thống kênh rạch TP.HCM).
          </p>
          <div className="p-3 bg-stone-50 rounded-xl space-y-1.5 text-xs text-stone-700">
            <p><b>• Cột A:</b> Quy định nồng độ các chất ô nhiễm khi xả vào nguồn nước dùng cho mục đích cấp nước sinh hoạt.</p>
            <p><b>• Cột B:</b> Quy định nồng độ khi xả vào nguồn nước không dùng cho mục đích cấp nước sinh hoạt (giao thông thủy, tưới tiêu tiêu thoát).</p>
            <p><b>• Hệ số Kq:</b> Phản ánh khả năng tự làm sạch của sông suối dựa trên lưu lượng Q.</p>
            <p><b>• Hệ số Kf:</b> Phản ánh quy mô xả thải của doanh nghiệp để khuyến khích giảm thiểu lưu lượng.</p>
          </div>
        </div>

        {/* QCVN 14 */}
        <div className="card space-y-3">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-emerald-100 text-emerald-800 font-bold text-sm">14</span>
            <h3 className="font-bold text-stone-900 text-lg">QCVN 14:2008/BTNMT</h3>
          </div>
          <p className="text-xs font-semibold text-emerald-800 uppercase tracking-wide">
            Quy chuẩn kỹ thuật quốc gia về nước thải sinh hoạt
          </p>
          <p className="text-sm text-stone-600 leading-relaxed">
            Áp dụng cho các cơ sở công cộng, doanh trại lực lượng vũ trang, cơ sở dịch vụ, khu chung cư và khu dân cư tập trung xả nước thải sinh hoạt ra môi trường.
          </p>
          <div className="p-3 bg-stone-50 rounded-xl space-y-1.5 text-xs text-stone-700">
            <p><b>• Chỉ tiêu chính:</b> pH, BOD₅, Tổng chất rắn lơ lửng (TSS), Tổng chất rắn hòa tan (TDS), Sunfua, Nitrat, Dầu mỡ động thực vật, Tổng Coliform.</p>
            <p><b>• Hệ số k:</b> Phụ thuộc vào loại hình cơ sở dịch vụ, quy mô số người hoặc số giường bệnh lưu trú.</p>
            <p><b>• Tự động phân cấp:</b> Đạt chuẩn (Xanh), Cảnh báo tiệm cận (Vàng), Vi phạm vượt chuẩn (Đỏ nhấp nháy trên bản đồ).</p>
          </div>
        </div>
      </div>

      {/* WEB GIS & SPATIAL ALGORITHMS EXPLANATION */}
      <section className="card space-y-4">
        <h3 className="font-bold text-stone-900 text-lg flex items-center gap-2">
          <ScaleIcon className="h-5 w-5 text-amber-700" />
          Các Thuật Toán Không Gian Nền Tảng (Spatial Analysis Engine)
        </h3>
        <div className="grid md:grid-cols-3 gap-4 text-sm">
          <div className="p-4 rounded-2xl bg-sky-50 border border-sky-100 space-y-2">
            <p className="font-bold text-sky-900 flex items-center gap-1.5">
              <Icon icon="carbon:radar" className="h-5 w-5 text-sky-600 flex-shrink-0" />
              Phân tích vùng đệm (ST_Buffer)
            </p>
            <p className="text-stone-600 text-xs leading-relaxed">
              Tạo vùng ảnh hưởng hình học quanh điểm xả thải với bán kính linh hoạt (200m, 500m, 1km, 5km) bằng hàm PostGIS.
              Tự động truy vấn danh sách công trình nhạy cảm (nhà máy nước Thủ Đức, Tân Hiệp, khu nuôi thủy sản) nằm trong diện nguy cơ.
            </p>
            <code className="text-[11px] block bg-white p-2 rounded border border-sky-200 text-sky-800 font-mono">
              ST_Buffer(geom::geography, R)::geometry
            </code>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100 space-y-2">
            <p className="font-bold text-emerald-900 flex items-center gap-1.5">
              <Icon icon="carbon:fire" className="h-5 w-5 text-emerald-600 flex-shrink-0" />
              Bản đồ mật độ (Heatmap / KDE)
            </p>
            <p className="text-stone-600 text-xs leading-relaxed">
              Thuật toán ước lượng mật độ hạt nhân (Kernel Density Estimation) làm nổi bật các "điểm nóng" (hotspots) tập trung nhiều cơ sở vi phạm hoặc có lưu lượng phát thải lớn tại các KCN Tân Bình, Linh Trung, Tân Thuận.
            </p>
            <code className="text-[11px] block bg-white p-2 rounded border border-emerald-200 text-emerald-800 font-mono">
              weight = f(vi_pham, luu_luong)
            </code>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-100 space-y-2">
            <p className="font-bold text-amber-900 flex items-center gap-1.5">
              <Icon icon="carbon:earth-filled" className="h-5 w-5 text-amber-600 flex-shrink-0" />
              Chuyển đổi tọa độ VN-2000 & WGS-84
            </p>
            <p className="text-stone-600 text-xs leading-relaxed">
              Hệ thống chuyển đổi chuẩn xác giữa tọa độ địa lý quốc tế WGS-84 (EPSG:4326) phục vụ bản đồ Web Leaflet.js và hệ quy chiếu quốc gia VN-2000 kinh tuyến trục TP.HCM 105°45' (EPSG:5899).
            </p>
            <code className="text-[11px] block bg-white p-2 rounded border border-amber-200 text-amber-800 font-mono">
              ST_Transform(geom, 5899)
            </code>
          </div>
        </div>
      </section>

      {/* TÀI LIỆU THAM KHẢO & TẢI VĂN BẢN */}
      <section className="card bg-stone-50 border border-stone-200">
        <h4 className="font-bold text-stone-900 text-sm mb-3 flex items-center gap-2">
          <DocumentTextIcon className="h-4 w-4 text-stone-500" />
          Văn Bản Quy Phạm Pháp Luật Áp Dụng
        </h4>
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3 bg-white rounded-xl border border-stone-200 flex items-center justify-between">
            <div>
              <p className="font-semibold text-stone-800">Luật Bảo vệ Môi trường 2020</p>
              <p className="text-stone-400">Luật số 72/2020/QH14</p>
            </div>
            <span className="chip chip-blue">Hiệu lực</span>
          </div>
          <div className="p-3 bg-white rounded-xl border border-stone-200 flex items-center justify-between">
            <div>
              <p className="font-semibold text-stone-800">QCVN 40:2011/BTNMT</p>
              <p className="text-stone-400">Nước thải công nghiệp</p>
            </div>
            <span className="chip chip-green">Áp dụng</span>
          </div>
          <div className="p-3 bg-white rounded-xl border border-stone-200 flex items-center justify-between">
            <div>
              <p className="font-semibold text-stone-800">QCVN 14:2008/BTNMT</p>
              <p className="text-stone-400">Nước thải sinh hoạt</p>
            </div>
            <span className="chip chip-green">Áp dụng</span>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Knowledge
