import React, { useState, useEffect, useRef } from 'react'
import { Bar, Line, Doughnut, Radar } from 'react-chartjs-2'
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement,
  PointElement, ArcElement, RadialLinearScale, Title, Tooltip, Legend, Filler,
} from 'chart.js'
import api from '../api/client'
import { toast } from 'react-hot-toast'
import {
  BeakerIcon, ExclamationTriangleIcon, CheckCircleIcon, ClockIcon,
  DocumentChartBarIcon
} from '@heroicons/react/24/outline'

ChartJS.register(
  CategoryScale, LinearScale, BarElement, LineElement, PointElement,
  ArcElement, RadialLinearScale, Title, Tooltip, Legend, Filler,
)

// Animated counter hook
const useCountUp = (target, duration = 1200) => {
  const [count, setCount] = useState(0)
  const rafRef = useRef(null)
  useEffect(() => {
    if (target == null || typeof target !== 'number') {
      setCount(target ?? 0)
      return
    }
    const start = performance.now()
    const step = (now) => {
      const elapsed = now - start
      const progress = Math.min(elapsed / duration, 1)
      const ease = 1 - Math.pow(1 - progress, 3)
      setCount(Math.round(target * ease))
      if (progress < 1) rafRef.current = requestAnimationFrame(step)
    }
    rafRef.current = requestAnimationFrame(step)
    return () => rafRef.current && cancelAnimationFrame(rafRef.current)
  }, [target, duration])
  return count
}

const KPICard = ({ label, value, sub, icon: Icon, bgGradient, textColor, border, iconBg }) => {
  const numericValue = typeof value === 'number' ? value : (parseInt(value) || null)
  const displayValue = numericValue !== null ? numericValue : value
  const animatedVal = useCountUp(numericValue)

  return (
    <div className={`glass-card hover-lift transition-smooth rounded-2xl p-6 border-l-4 ${border}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-stone-500">{label}</p>
          <p className={`text-3xl font-bold leading-tight mt-1 ${textColor}`}>
            {numericValue !== null ? animatedVal : displayValue}
          </p>
          {sub && <p className="text-xs text-stone-400 mt-1">{sub}</p>}
        </div>
        <div className={`p-3 rounded-2xl ${iconBg || bgGradient}`}>
          <Icon className={`h-8 w-8 ${textColor}`} />
        </div>
      </div>
    </div>
  )
}

const AdminDashboard = () => {
  const [thongKe, setThongKe] = useState(null)
  const [loading, setLoading] = useState(true)
  const [nam, setNam] = useState('ALL')

  useEffect(() => { fetchThongKe() }, [nam])

  const fetchThongKe = async () => {
    try {
      setLoading(true)
      const url = nam === 'ALL' ? '/api/gis/bao-cao/thong-ke' : `/api/gis/bao-cao/thong-ke?nam=${nam}`
      const { data } = await api.get(url)
      setThongKe(data)
    } catch {
      toast.error('Lỗi tải thống kê')
    } finally {
      setLoading(false)
    }
  }

  const allYears = [2020, 2021, 2022, 2023, 2024, 2025, 2026]
  const isAllYears = nam === 'ALL'

  const xuHuong = thongKe?.xu_huong_theo_nam || []
  const xuHuongThang = thongKe?.xu_huong_theo_thang || []

  const getSeries = (key) => {
    if (isAllYears) {
      return allYears.map((y) => {
        const row = xuHuong.find((x) => x.nam === y)
        if (!row) return 0
        if (key === 'dat') return row.dat ?? Math.max(0, (row.tong || 0) - (row.vi_pham || 0) - (row.canh_bao || 0))
        return row[key] || 0
      })
    }
    return xuHuongThang.map((row) => {
      if (key === 'dat') return row.dat ?? Math.max(0, (row.tong || 0) - (row.vi_pham || 0) - (row.canh_bao || 0))
      return row[key] || 0
    })
  }

  const topDiem = thongKe?.top_diem_vi_pham || []
  const tk = thongKe?.thong_ke_trang_thai || {}

  const lineData = {
    labels: isAllYears ? allYears.map(String) : xuHuongThang.map((x) => `Tháng ${x.thang}`),
    datasets: [
      {
        label: 'Vi phạm',
        data: getSeries('vi_pham'),
        borderColor: '#dc2626', backgroundColor: 'rgba(220,38,38,0.08)',
        tension: 0.4, fill: true, pointRadius: 5, pointHoverRadius: 7,
      },
      {
        label: 'Cảnh báo',
        data: getSeries('canh_bao'),
        borderColor: '#d97706', backgroundColor: 'rgba(217,119,6,0.07)',
        tension: 0.4, fill: true, pointRadius: 5, pointHoverRadius: 7,
      },
      {
        label: 'Đạt chuẩn',
        data: getSeries('dat'),
        borderColor: '#16a34a', backgroundColor: 'rgba(22,163,74,0.07)',
        tension: 0.4, fill: true, pointRadius: 5, pointHoverRadius: 7,
      },
    ],
  }

  const barData = {
    labels: topDiem.map(d => (d.ten_co_so || d.ten_diem_xa || `Điểm ${d.diem_xa_id}`).substring(0, 20) + '…'),
    datasets: [{
      label: 'Số lần vi phạm',
      data: topDiem.map(d => d.so_vi_pham),
      backgroundColor: topDiem.map((_, i) => {
        const palette = ['#dc2626','#ef4444','#f97316','#f59e0b','#eab308','#84cc16','#22c55e','#06b6d4','#3b82f6','#8b5cf6']
        return palette[i] || '#dc2626'
      }),
      borderRadius: 8,
    }],
  }

  const doughnutData = {
    labels: ['Đạt chuẩn', 'Cảnh báo', 'Vi phạm'],
    datasets: [{
      data: [tk.DAT || 0, tk.CANH_BAO || 0, tk.VI_PHAM || 0],
      backgroundColor: ['#16a34a', '#d97706', '#dc2626'],
      borderColor: ['#ffffff'],
      borderWidth: 3,
      hoverOffset: 8,
    }],
  }

  const chiSo = thongKe?.thong_ke_chi_so || {}
  const chiSoKeys = Object.keys(chiSo)
  const radarData = {
    labels: chiSoKeys.map(k => k.toUpperCase()),
    datasets: [{
      label: 'Trung bình',
      data: chiSoKeys.map(k => chiSo[k]?.avg || 0),
      backgroundColor: 'rgba(2,132,199,0.15)',
      borderColor: '#0284c7',
      pointBackgroundColor: '#0284c7',
    }],
  }

  const lineOpts = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      title: {
        display: true,
        text: isAllYears ? 'Xu hướng ô nhiễm 2020–2026' : `Xu hướng ô nhiễm theo tháng — Năm ${nam}`,
      },
    },
    scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
  }

  const barOpts = {
    responsive: true,
    plugins: {
      legend: { display: false },
      title: {
        display: true,
        text: isAllYears ? 'Top 10 cơ sở nguy cơ cao (2020–2026)' : `Top 10 cơ sở nguy cơ cao năm ${nam}`,
      },
    },
    scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
  }

  const doughOpts = {
    responsive: true,
    plugins: {
      legend: { position: 'bottom' },
      title: { display: true, text: isAllYears ? 'Tỷ lệ trạng thái QCVN' : `Tỷ lệ trạng thái QCVN năm ${nam}` },
    },
  }

  if (loading && !thongKe) return (
    <div className="flex items-center justify-center h-[60vh]">
      <div className="text-center">
        <div className="relative mx-auto w-14 h-14">
          <div className="absolute inset-0 rounded-full border-4 border-sky-100" />
          <div className="absolute inset-0 rounded-full border-4 border-t-sky-600 animate-spin" />
        </div>
        <div className="mt-4 space-y-2">
          <div className="skeleton h-4 w-32 mx-auto rounded" />
          <div className="skeleton h-3 w-24 mx-auto rounded" />
        </div>
      </div>
    </div>
  )

  const tileTotal = (tk.DAT || 0) + (tk.CANH_BAO || 0) + (tk.VI_PHAM || 0)
  const compliance = tileTotal ? Math.round(((tk.DAT || 0) / tileTotal) * 100) : 0

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Hero Header */}
      <div className="hero-gradient rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white/5 blur-3xl -translate-y-16 translate-x-16" />
        <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-emerald-400/10 blur-2xl translate-y-12 -translate-x-12" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2.5 rounded-2xl bg-white/15 backdrop-blur-sm">
                <DocumentChartBarIcon className="h-7 w-7 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-white">Trung tâm điều hành</h1>
            </div>
            <p className="text-white/75 text-sm">KPI tổng hợp môi trường TP.HCM — Chọn năm để xem thống kê</p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <label className="text-sm font-semibold text-white/80">Năm:</label>
            <div className="flex gap-1 flex-wrap">
              <button
                onClick={() => setNam('ALL')}
                className={`px-3 py-1.5 rounded-xl text-sm font-semibold transition-all ${
                  nam === 'ALL'
                    ? 'bg-white text-sky-700 shadow-md'
                    : 'bg-white/15 text-white hover:bg-white/25 backdrop-blur-sm'
                }`}
              >
                Tất cả
              </button>
              {allYears.map(y => (
                <button
                  key={y}
                  onClick={() => setNam(y)}
                  className={`px-3 py-1.5 rounded-xl text-sm font-semibold transition-all ${
                    nam === y
                      ? 'bg-white text-sky-700 shadow-md'
                      : 'bg-white/15 text-white hover:bg-white/25 backdrop-blur-sm'
                  }`}
                >
                  {y}
                </button>
              ))}
            </div>
            <button onClick={fetchThongKe} className="px-3 py-1.5 rounded-xl text-sm font-semibold bg-white/20 text-white hover:bg-white/30 transition-all backdrop-blur-sm border border-white/20">
              ↻ Làm mới
            </button>
          </div>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          label="Tổng lần quan trắc"
          value={thongKe?.tong_so_lan_quan_trac ?? '—'}
          sub={isAllYears ? 'Toàn giai đoạn 2020–2026' : `Năm ${nam}`}
          icon={BeakerIcon}
          bgGradient="bg-sky-50"
          iconBg="bg-sky-100"
          textColor="text-sky-700"
          border="border-sky-500"
        />
        <KPICard
          label="Vi phạm QCVN"
          value={tk.VI_PHAM ?? '—'}
          sub="Cần xử lý ngay"
          icon={ExclamationTriangleIcon}
          bgGradient="bg-red-50"
          iconBg="bg-red-100"
          textColor="text-red-700"
          border="border-red-500"
        />
        <KPICard
          label="Cảnh báo"
          value={tk.CANH_BAO ?? '—'}
          sub="Theo dõi chặt"
          icon={ClockIcon}
          bgGradient="bg-amber-50"
          iconBg="bg-amber-100"
          textColor="text-amber-700"
          border="border-amber-500"
        />
        <KPICard
          label="Đạt chuẩn"
          value={tk.DAT ?? '—'}
          sub={`Tỷ lệ: ${compliance}%`}
          icon={CheckCircleIcon}
          bgGradient="bg-emerald-50"
          iconBg="bg-emerald-100"
          textColor="text-emerald-700"
          border="border-emerald-500"
        />
      </div>

      {/* Compliance bar */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center justify-between mb-3">
          <p className="font-semibold text-stone-800">
            {isAllYears ? 'Tỷ lệ tuân thủ QCVN (2020–2026)' : `Tỷ lệ tuân thủ QCVN năm ${nam}`}
          </p>
          <span className={`chip ${compliance >= 70 ? 'chip-green' : compliance >= 50 ? 'chip-yellow' : 'chip-red'}`}>
            {compliance}%
          </span>
        </div>
        <div className="h-4 bg-stone-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-1000 ${
              compliance >= 70 ? 'bg-gradient-to-r from-emerald-500 to-green-500' :
              compliance >= 50 ? 'bg-gradient-to-r from-amber-400 to-yellow-500' :
              'bg-gradient-to-r from-red-500 to-red-600'
            }`}
            style={{ width: `${compliance}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-stone-400 mt-2">
          <span>0%</span><span>50%</span><span>100%</span>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-6">
          <Line data={lineData} options={lineOpts} />
        </div>
        <div className="glass-card rounded-2xl p-6">
          {topDiem.length > 0 ? (
            <Bar data={barData} options={barOpts} />
          ) : (
            <div className="h-full min-h-[240px] flex items-center justify-center text-sm text-stone-400">
              Không ghi nhận vi phạm nào trong giai đoạn này.
            </div>
          )}
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="glass-card rounded-2xl p-6 flex items-center justify-center">
          <div className="max-w-[280px] w-full">
            <Doughnut data={doughnutData} options={doughOpts} />
          </div>
        </div>

        {chiSoKeys.length > 2 && (
          <div className="glass-card rounded-2xl p-6">
            <p className="font-semibold text-stone-800 mb-3">Radar chỉ số môi trường (TB)</p>
            <Radar data={radarData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
          </div>
        )}

        {/* Quick stats */}
        <div className="glass-card rounded-2xl p-6 space-y-3">
          <p className="font-semibold text-stone-800">
            {isAllYears ? 'Chỉ số chi tiết (2020–2026)' : `Chỉ số chi tiết năm ${nam}`}
          </p>
          {chiSoKeys.length > 0 ? (
            chiSoKeys.map((k) => (
              <div key={k} className="flex items-center justify-between p-3 bg-stone-50 rounded-xl hover-lift transition-smooth">
                <div>
                  <p className="text-xs font-semibold text-stone-500 uppercase">{k}</p>
                  <p className="text-lg font-bold text-sky-700">{chiSo[k]?.avg?.toFixed(2) ?? '—'}</p>
                </div>
                <div className="text-right text-xs text-stone-400">
                  <p>Min: {chiSo[k]?.min?.toFixed(1) ?? '—'}</p>
                  <p>Max: {chiSo[k]?.max?.toFixed(1) ?? '—'}</p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-stone-400 text-sm text-center py-6">Chưa có dữ liệu chỉ số cho giai đoạn này</p>
          )}
        </div>
      </div>

      {/* Top violations table */}
      {topDiem.length > 0 && (
        <div className="glass-card rounded-2xl p-6">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <ExclamationTriangleIcon className="h-5 w-5 text-red-600" />
            Top 10 cơ sở vi phạm nhiều nhất {isAllYears ? '' : `(Năm ${nam})`}
          </h3>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Cơ sở / Điểm xả</th>
                  <th>Số lần vi phạm</th>
                  <th>Mức độ</th>
                </tr>
              </thead>
              <tbody>
                {topDiem.map((d, i) => (
                  <tr key={i}>
                    <td className="font-bold text-stone-500">{i + 1}</td>
                    <td className="font-medium">{d.ten_co_so || d.ten_diem_xa || `Điểm #${d.diem_xa_id}`}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-stone-100 rounded-full max-w-[80px]">
                          <div
                            className="h-2 rounded-full bg-red-500"
                            style={{ width: `${Math.min(100, (d.so_vi_pham / (topDiem[0]?.so_vi_pham || 1)) * 100)}%` }}
                          />
                        </div>
                        <span className="font-bold text-red-700">{d.so_vi_pham}</span>
                      </div>
                    </td>
                    <td>
                      <span className={`chip ${d.so_vi_pham >= 5 ? 'chip-red' : 'chip-yellow'}`}>
                        {d.so_vi_pham >= 5 ? 'Cao' : 'Trung bình'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminDashboard
