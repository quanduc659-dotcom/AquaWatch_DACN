import React, { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '@iconify/react'
import api from '../api/client'
import {
  MapIcon, ExclamationTriangleIcon, CheckCircleIcon, ClockIcon,
  ArrowRightIcon, BeakerIcon, GlobeAltIcon, UserGroupIcon
} from '@heroicons/react/24/outline'

// Animated counter hook
function useCountUp(target, duration = 1200) {
  const [count, setCount] = useState(0)
  const rafRef = useRef(null)
  useEffect(() => {
    if (!target || isNaN(target)) return
    const start = performance.now()
    const step = (now) => {
      const elapsed = now - start
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.round(eased * target))
      if (progress < 1) rafRef.current = requestAnimationFrame(step)
    }
    rafRef.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafRef.current)
  }, [target, duration])
  return count
}

const StatCard = ({ label, value, tone, icon: IconComponent, iconifyIcon, bgGlass }) => {
  const numVal = typeof value === 'number' ? value : parseInt(value)
  const animated = useCountUp(isNaN(numVal) ? 0 : numVal)
  const displayVal = isNaN(numVal) ? value : animated

  return (
    <div className={`glass-card flex items-center gap-4 hover-lift cursor-default transition-smooth ${bgGlass || ''}`}>
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm
        ${tone.replace('text-', 'bg-').replace('-700', '-100').replace('-600', '-100')}`}>
        {iconifyIcon
          ? <Icon icon={iconifyIcon} className={`h-7 w-7 ${tone}`} />
          : <IconComponent className={`h-7 w-7 ${tone}`} />
        }
      </div>
      <div>
        <p className="text-sm text-stone-500 font-medium">{label}</p>
        <p className={`text-3xl font-bold leading-tight ${tone}`}>{displayVal}</p>
      </div>
    </div>
  )
}

const Home = () => {
  const [kpi, setKpi] = useState(null)

  useEffect(() => {
    api.get('/api/gis/bao-cao/thong-ke').then((r) => setKpi(r.data)).catch(() => {})
  }, [])

  const features = [
    {
      icon: 'carbon:map',
      title: 'Bản đồ GIS đa lớp',
      desc: 'Hiển thị điểm xả thải, sông rạch, quận huyện; heatmap ô nhiễm, phản ánh cộng đồng. Phóng to, tắt/bật lớp, click popup tức thì.',
      gradient: 'from-sky-50 to-sky-100/60',
      border: 'border-sky-200',
      iconColor: 'text-sky-700',
      iconBg: 'bg-sky-100',
      link: '/ban-do',
    },
    {
      icon: 'carbon:time',
      title: 'Chuỗi thời gian 2020–2026',
      desc: 'Time-slider theo tháng/năm, xem diễn biến chất lượng môi trường và chỉ số NDWI Sentinel-2.',
      gradient: 'from-emerald-50 to-emerald-100/60',
      border: 'border-emerald-200',
      iconColor: 'text-emerald-700',
      iconBg: 'bg-emerald-100',
      link: '/slider',
    },
    {
      icon: 'carbon:chemistry',
      title: 'Đối chiếu QCVN tự động',
      desc: 'So sánh pH, BOD5, COD, TSS, NH4+ với QCVN 40:2011 & 14:2008; đổi màu marker Xanh / Vàng / Đỏ tức thì.',
      gradient: 'from-amber-50 to-amber-100/60',
      border: 'border-amber-200',
      iconColor: 'text-amber-700',
      iconBg: 'bg-amber-100',
      link: '/kien-thuc',
    },
    {
      icon: 'solar:chart-square-bold',
      title: 'Dashboard điều hành',
      desc: 'KPI tổng hợp, biểu đồ xu hướng ô nhiễm 2020–2026, Top 10 cơ sở nguy cơ cao.',
      gradient: 'from-sky-50 to-indigo-50',
      border: 'border-sky-200',
      iconColor: 'text-sky-700',
      iconBg: 'bg-sky-100',
      link: '/dashboard',
    },
    {
      icon: 'carbon:radar',
      title: 'Buffer & Spatial Query',
      desc: 'Khoanh vùng ảnh hưởng 200m–5km bằng ST_Buffer, truy vấn đa tiêu chí kết hợp không gian & thuộc tính.',
      gradient: 'from-emerald-50 to-teal-50',
      border: 'border-emerald-200',
      iconColor: 'text-emerald-700',
      iconBg: 'bg-emerald-100',
      link: '/ban-do',
    },
    {
      icon: 'carbon:document-export',
      title: 'Xuất nhập Excel / PDF / GeoJSON',
      desc: 'Import quan trắc từ Excel, xuất biên bản PDF có QR, xuất GeoJSON/Shapefile toàn lớp dữ liệu.',
      gradient: 'from-amber-50 to-orange-50',
      border: 'border-amber-200',
      iconColor: 'text-amber-700',
      iconBg: 'bg-amber-100',
      link: '/bao-cao',
    },
  ]

  return (
    <div className="space-y-10 animate-fade-in">

      {/* ===== HERO ===== */}
      <section className="page-hero min-h-[500px] shadow-2xl rounded-2xl overflow-hidden">
        <img
          src="/images/hero-saigon-river.jpg"
          alt="Sông Sài Gòn và cảnh quan môi trường"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="page-hero-overlay" />

        {/* Decorative blobs */}
        <div className="absolute top-8 right-8 h-72 w-72 rounded-full bg-sky-400/15 blur-3xl" />
        <div className="absolute bottom-8 right-32 h-56 w-56 rounded-full bg-emerald-400/15 blur-2xl" />
        <div className="absolute top-1/2 left-1/2 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl -translate-x-1/2 -translate-y-1/2" />

        <div className="relative z-10 p-8 md:p-14 max-w-3xl text-white h-full flex flex-col justify-center">
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-semibold uppercase tracking-widest w-fit backdrop-blur-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            Tin học môi trường · Web GIS
          </span>
          <h1 className="mt-5 text-4xl md:text-5xl font-bold leading-tight">
            Giám sát điểm xả thải<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 via-cyan-300 to-emerald-300">
              TP.HCM 2020–2026
            </span>
          </h1>
          <p className="mt-5 text-white/85 text-base md:text-lg leading-relaxed max-w-2xl">
            Bản đồ đa lớp PostGIS, đối chiếu QCVN 40 & 14 tự động, phân tích vùng đệm Buffer,
            heatmap ô nhiễm, cổng phản ánh cộng đồng GPS và trung tâm điều hành cho cán bộ – lãnh đạo.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/ban-do" className="btn-primary shadow-lg shadow-sky-500/25">
              <MapIcon className="h-5 w-5" />
              Mở bản đồ GIS
            </Link>
            <Link to="/phan-anh" className="btn-earth">
              Gửi phản ánh
            </Link>
            <Link to="/kien-thuc" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold transition-all border border-white/20 backdrop-blur-sm">
              Quy chuẩn QCVN
            </Link>
          </div>
        </div>
      </section>

      {/* ===== KPI STATS ===== */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Tổng quan trắc"
          value={kpi?.tong_so_lan_quan_trac ?? 0}
          tone="text-sky-700"
          icon={BeakerIcon}
        />
        <StatCard
          label="Đạt chuẩn"
          value={kpi?.thong_ke_trang_thai?.DAT ?? 0}
          tone="text-emerald-700"
          icon={CheckCircleIcon}
        />
        <StatCard
          label="Cảnh báo"
          value={kpi?.thong_ke_trang_thai?.CANH_BAO ?? 0}
          tone="text-amber-700"
          icon={ClockIcon}
        />
        <StatCard
          label="Vi phạm"
          value={kpi?.thong_ke_trang_thai?.VI_PHAM ?? 0}
          tone="text-red-700"
          icon={ExclamationTriangleIcon}
        />
      </section>

      {/* ===== FEATURES GRID ===== */}
      <section>
        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-stone-900">Tính năng toàn diện</h2>
          <p className="mt-2 text-stone-500">Hệ thống tích hợp đầy đủ cho quản lý môi trường hiện đại</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <Link
              key={i}
              to={f.link}
              className={`group relative overflow-hidden rounded-2xl border p-6
                bg-gradient-to-br ${f.gradient} ${f.border}
                hover:-translate-y-1.5 hover:shadow-xl transition-all duration-300`}
            >
              {/* Shimmer on hover */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500
                bg-gradient-to-br from-white/30 to-transparent pointer-events-none" />

              <div className={`inline-flex p-2.5 rounded-xl ${f.iconBg} mb-4 shadow-sm`}>
                <Icon icon={f.icon} className={`h-7 w-7 ${f.iconColor}`} />
              </div>
              <h3 className="font-bold text-stone-900 group-hover:text-sky-800 transition-colors text-base">{f.title}</h3>
              <p className="mt-2 text-sm text-stone-600 leading-relaxed">{f.desc}</p>
              <div className="mt-4 flex items-center gap-1 text-sky-700 text-sm font-semibold">
                Khám phá <ArrowRightIcon className="h-4 w-4 group-hover:translate-x-1.5 transition-transform duration-200" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ===== ROLE CARDS ===== */}
      <section className="glass-card">
        <h2 className="text-xl font-bold flex items-center gap-2 mb-1">
          <span className="p-1.5 bg-sky-100 rounded-lg">
            <UserGroupIcon className="h-5 w-5 text-sky-700" />
          </span>
          Ba vai trò, một hệ thống thống nhất
        </h2>
        <p className="text-stone-500 text-sm mb-6">Mỗi vai trò có giao diện và quyền hạn riêng biệt, phân quyền RBAC chặt chẽ.</p>

        <div className="grid md:grid-cols-3 gap-5">
          {/* Khach / Nguoi dan */}
          <div className="rounded-2xl p-5 bg-gradient-to-br from-sky-50 to-sky-100/60 border border-sky-200 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-11 w-11 rounded-xl bg-sky-600 flex items-center justify-center shadow-md shadow-sky-200">
                <UserGroupIcon className="h-5 w-5 text-white" />
              </div>
              <h3 className="font-bold text-sky-900">Khách / Người dân</h3>
            </div>
            <ul className="text-sm text-stone-600 space-y-2">
              {[
                'Bản đồ GIS đa lớp công khai',
                'Xem trạng thái Đạt / Cảnh báo / Vi phạm',
                'Tra cứu lịch sử quan trắc 2020–2026',
                'Gửi phản ánh GPS + ảnh hiện trường',
                'Theo dõi tiến độ xử lý phản ánh',
              ].map((s) => (
                <li key={s} className="flex items-start gap-2">
                  <CheckCircleIcon className="h-4 w-4 text-sky-600 mt-0.5 flex-shrink-0" />
                  {s}
                </li>
              ))}
            </ul>
          </div>

          {/* Staff */}
          <div className="rounded-2xl p-5 bg-gradient-to-br from-emerald-50 to-emerald-100/60 border border-emerald-200 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-11 w-11 rounded-xl bg-emerald-700 flex items-center justify-center shadow-md shadow-emerald-200">
                <Icon icon="carbon:badge" className="h-5 w-5 text-white" />
              </div>
              <h3 className="font-bold text-emerald-900">Staff – Cán bộ</h3>
            </div>
            <ul className="text-sm text-stone-600 space-y-2">
              {[
                'Nhập quan trắc, tự đối chiếu QCVN',
                'Import/xuất Excel dữ liệu quan trắc',
                'Workflow xử lý phản ánh cộng đồng',
                'Buffer phân tích vùng ảnh hưởng',
                'Truy vấn đa tiêu chí không gian',
                'Xuất biên bản PDF + mã QR',
              ].map((s) => (
                <li key={s} className="flex items-start gap-2">
                  <CheckCircleIcon className="h-4 w-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                  {s}
                </li>
              ))}
            </ul>
          </div>

          {/* Admin */}
          <div className="rounded-2xl p-5 bg-gradient-to-br from-amber-50 to-amber-100/60 border border-amber-200 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-11 w-11 rounded-xl bg-amber-700 flex items-center justify-center shadow-md shadow-amber-200">
                <Icon icon="carbon:security" className="h-5 w-5 text-white" />
              </div>
              <h3 className="font-bold text-amber-900">Admin – Lãnh đạo</h3>
            </div>
            <ul className="text-sm text-stone-600 space-y-2">
              {[
                'Dashboard KPI toàn diện 2020–2026',
                'Phân quyền RBAC tài khoản',
                'Audit trail lịch sử dữ liệu',
                'Export GeoJSON / Shapefile',
                'Cấu hình bảng QCVN linh hoạt',
                'Quản lý toàn bộ cơ sở & điểm xả',
              ].map((s) => (
                <li key={s} className="flex items-start gap-2">
                  <CheckCircleIcon className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ===== QUICK ACTIONS ===== */}
      <section className="grid md:grid-cols-2 gap-6">
        <article className="glass-card overflow-hidden !p-0 group hover:shadow-2xl transition-shadow duration-300">
          <div className="relative h-52 overflow-hidden">
            <img src="/images/staff-field.jpg" alt="Cán bộ lấy mẫu nước thải" className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-700" />
            <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/85 to-transparent" />
            <span className="absolute top-4 left-4 chip chip-green">Cán bộ / Staff</span>
          </div>
          <div className="p-6">
            <h2 className="text-xl font-bold">Bàn tác nghiệp thực địa</h2>
            <p className="mt-2 text-stone-600 text-sm">Nhập kết quả quan trắc, xử lý phản ánh, phân tích vùng đệm ST_Buffer, xuất biên bản PDF/Excel kèm mã QR.</p>
            <Link to="/van-hanh" className="inline-flex items-center gap-2 mt-4 text-emerald-700 font-semibold hover:gap-3 transition-all">
              Vào bàn làm việc <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </article>

        <article className="glass-card overflow-hidden !p-0 group hover:shadow-2xl transition-shadow duration-300">
          <div className="relative h-52 overflow-hidden">
            <img src="/images/citizen-report.jpg" alt="Người dân phản ánh ô nhiễm" className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-700" />
            <div className="absolute inset-0 bg-gradient-to-t from-sky-950/85 to-transparent" />
            <span className="absolute top-4 left-4 chip chip-blue">Khách & cộng đồng</span>
          </div>
          <div className="p-6">
            <h2 className="text-xl font-bold">Cổng phản ánh GPS + ảnh</h2>
            <p className="mt-2 text-stone-600 text-sm">Người dân gửi sự cố kèm tọa độ GPS, ảnh hiện trường và theo dõi trạng thái xử lý theo thời gian thực.</p>
            <Link to="/phan-anh" className="inline-flex items-center gap-2 mt-4 text-sky-700 font-semibold hover:gap-3 transition-all">
              Gửi phản ánh ngay <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </article>
      </section>

      {/* ===== TECH STACK ===== */}
      <section className="rounded-2xl overflow-hidden bg-gradient-to-br from-sky-900 via-blue-900 to-emerald-900 text-white p-8 shadow-2xl">
        <div className="text-center mb-6">
          <h2 className="text-xl font-bold">Công nghệ nền tảng</h2>
          <p className="text-white/70 text-sm mt-1">Kiến trúc Web GIS Client-Server phân tách độc lập</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'React.js + Vite', desc: 'Frontend SPA', icon: 'logos:react' },
            { label: 'FastAPI + Python', desc: 'Backend RESTful', icon: 'logos:python' },
            { label: 'PostgreSQL/PostGIS', desc: 'Spatial Database', icon: 'logos:postgresql' },
            { label: 'Leaflet.js', desc: 'Interactive Map', icon: 'logos:leaflet' },
          ].map((t) => (
            <div key={t.label} className="rounded-xl bg-white/10 backdrop-blur-sm p-4 text-center hover:bg-white/20 hover:-translate-y-1 transition-all duration-200 border border-white/10">
              <div className="flex justify-center mb-2">
                <Icon icon={t.icon} className="h-9 w-9" />
              </div>
              <p className="font-semibold text-sm">{t.label}</p>
              <p className="text-white/60 text-xs mt-0.5">{t.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default Home
