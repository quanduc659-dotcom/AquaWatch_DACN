import React, { useEffect, useRef, useState } from 'react'
import { Outlet, Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Icon } from '@iconify/react'
import api from '../api/client'
import {
  MapIcon, ClockIcon, ChartBarIcon, UserIcon, HomeIcon,
  BookOpenIcon, CircleStackIcon, UsersIcon, ClipboardDocumentCheckIcon,
  DocumentArrowDownIcon, Bars3Icon, XMarkIcon, ArrowRightOnRectangleIcon,
  ShieldCheckIcon, BellIcon, CheckCircleIcon, ExclamationTriangleIcon, InformationCircleIcon
} from '@heroicons/react/24/outline'
import { useAuth } from '../context/AuthContext'

const Layout = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout, isStaff, isAdmin } = useAuth()
  const [open, setOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifList, setNotifList] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [notifFilter, setNotifFilter] = useState('ALL') // ALL | UNREAD | PROGRESS | ALERT
  const notifRef = useRef(null)
  const wide = ['/ban-do', '/slider'].includes(location.pathname)

  const fetchNotifs = async () => {
    if (!user) return
    try {
      const { data } = await api.get('/api/thong-bao')
      setNotifList(data?.items || [])
      setUnreadCount(data?.unread_count || 0)
    } catch {
      // ignore background polling error
    }
  }

  useEffect(() => {
    if (!user) {
      setNotifList([])
      setUnreadCount(0)
      return
    }
    fetchNotifs()
    const timer = setInterval(fetchNotifs, 25000)
    return () => clearInterval(timer)
  }, [user, location.pathname])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const getNotifTarget = (tb) => {
    if (tb.lien_ket) {
      if (tb.lien_ket === '/van-hanh' && tb.loai === 'PHAN_ANH') return '/van-hanh?tab=phan_anh'
      if (tb.lien_ket === '/phan-anh') return '/phan-anh?tab=list'
      return tb.lien_ket
    }
    if (tb.loai === 'PHAN_ANH') return isStaff ? '/van-hanh?tab=phan_anh' : '/phan-anh?tab=list'
    if (tb.loai === 'VI_PHAM' || tb.loai === 'CANH_BAO') return isStaff ? '/van-hanh?tab=alerts' : '/ban-do'
    if (tb.loai === 'TIEN_DO') return isStaff ? '/van-hanh?tab=lich_su' : '/phan-anh?tab=list'
    return isStaff ? '/dashboard' : '/phan-anh?tab=list'
  }

  const markRead = async (tb) => {
    if (!tb.da_doc) {
      try {
        await api.patch(`/api/thong-bao/${tb.id}/doc`)
        setNotifList((prev) => prev.map((x) => (x.id === tb.id ? { ...x, da_doc: true } : x)))
        setUnreadCount((c) => Math.max(0, c - 1))
      } catch {}
    }
    const target = getNotifTarget(tb)
    setNotifOpen(false)
    navigate(target)
  }

  const markAllRead = async () => {
    try {
      await api.patch('/api/thong-bao/doc-tat-ca')
      setNotifList((prev) => prev.map((x) => ({ ...x, da_doc: true })))
      setUnreadCount(0)
    } catch {}
  }

  const filteredNotifs = notifList.filter((tb) => {
    if (notifFilter === 'UNREAD') return !tb.da_doc
    if (notifFilter === 'PROGRESS') return ['PHAN_ANH', 'TIEN_DO', 'HE_THONG'].includes(tb.loai)
    if (notifFilter === 'ALERT') return ['VI_PHAM', 'CANH_BAO'].includes(tb.loai)
    return true
  })

  const items = [
    { path: '/', label: 'Trang chủ', icon: HomeIcon },
    { path: '/ban-do', label: 'Bản đồ GIS', icon: MapIcon },
    { path: '/slider', label: 'Chuỗi thời gian', icon: ClockIcon },
    { path: '/phan-anh', label: 'Phản ánh', icon: UserIcon },
    { path: '/kien-thuc', label: 'QCVN & Kiến thức', icon: BookOpenIcon },
  ]
  if (isStaff) {
    items.push(
      { path: '/dashboard', label: 'Dashboard', icon: ChartBarIcon },
      { path: '/van-hanh', label: 'Tác nghiệp', icon: ClipboardDocumentCheckIcon },
      { path: '/du-lieu', label: 'Dữ liệu', icon: CircleStackIcon },
      { path: '/bao-cao', label: 'Xuất nhập', icon: DocumentArrowDownIcon },
    )
  }
  if (isAdmin) {
    items.push({ path: '/nguoi-dung', label: 'Người dùng', icon: UsersIcon })
  }

  const roleLabel = {
    ROLE_ADMIN: 'Quản trị viên',
    ROLE_INSPECTOR: 'Cán bộ kiểm tra',
    ROLE_CITIZEN: 'Người dân',
  }

  const roleColors = {
    ROLE_ADMIN: 'text-amber-700 bg-amber-50 border border-amber-200',
    ROLE_INSPECTOR: 'text-emerald-700 bg-emerald-50 border border-emerald-200',
    ROLE_CITIZEN: 'text-sky-700 bg-sky-50 border border-sky-200',
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* ===== HEADER ===== */}
      <header className="sticky top-0 z-[1000] bg-white/95 backdrop-blur-md border-b border-stone-200/60 shadow-sm">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6">
          <div className="flex justify-between items-center h-[72px]">

            {/* Logo thật từ ảnh logo-webgis.jpg */}
            <Link to="/" className="flex items-center gap-3 min-w-0 group">
              <div className="relative flex-shrink-0">
                <img
                  src="/images/logo-webgis.jpg"
                  alt="AquaWatch HCMC Logo"
                  className="h-11 w-11 rounded-full object-cover ring-2 ring-emerald-500/40 shadow-md group-hover:scale-105 transition-transform"
                />
                <span className="absolute -top-0.5 -right-0.5 h-3 w-3 bg-emerald-500 rounded-full border-2 border-white animate-pulse" />
              </div>
              <div className="min-w-0">
                <p className="text-base font-bold text-sky-900 leading-tight truncate">AquaWatch HCMC</p>
                <p className="text-[11px] text-amber-800/80 font-medium truncate">Web GIS giám sát xả thải 2020–2026</p>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-0.5">
              {items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    `nav-item ${isActive ? 'nav-item-active' : 'nav-item-inactive'}`
                  }
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </nav>

            {/* Right: user info + actions */}
            <div className="flex items-center gap-2">
              {user && (
                <div ref={notifRef} className="relative">
                  <button
                    onClick={() => { setNotifOpen(!notifOpen); if (!notifOpen) fetchNotifs() }}
                    className="relative p-2.5 rounded-xl hover:bg-sky-50 text-stone-600 hover:text-sky-700 transition-colors border border-transparent hover:border-sky-200"
                    title="Thông báo & Lịch sử tiến độ"
                  >
                    <BellIcon className="h-5 w-5" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center shadow">
                        {unreadCount > 99 ? '99+' : unreadCount}
                      </span>
                    )}
                  </button>

                  {notifOpen && (
                    <div className="absolute right-0 mt-2 w-[360px] sm:w-[400px] max-w-[92vw] bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden z-[1200] animate-slide-up">
                      <div className="px-4 py-3 bg-gradient-to-r from-sky-800 to-emerald-800 text-white flex items-center justify-between">
                        <div>
                          <p className="font-bold text-sm flex items-center gap-1.5">
                            <BellIcon className="h-4 w-4" />
                            Thông báo &amp; Lịch sử tiến độ
                          </p>
                          <p className="text-[11px] text-sky-100">
                            Vai trò: {roleLabel[user.vai_tro] || user.vai_tro} · {unreadCount} chưa đọc
                          </p>
                        </div>
                        {unreadCount > 0 && (
                          <button
                            onClick={markAllRead}
                            className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 transition"
                          >
                            Đọc tất cả
                          </button>
                        )}
                      </div>

                      <div className="px-3 py-2 border-b border-stone-100 bg-stone-50 flex gap-1 overflow-x-auto">
                        {[
                          { id: 'ALL', label: `Tất cả (${notifList.length})` },
                          { id: 'UNREAD', label: `Chưa đọc (${unreadCount})` },
                          { id: 'PROGRESS', label: 'Tiến độ / PA' },
                          { id: 'ALERT', label: 'Cảnh báo' },
                        ].map((tabItem) => (
                          <button
                            key={tabItem.id}
                            onClick={() => setNotifFilter(tabItem.id)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition ${
                              notifFilter === tabItem.id
                                ? 'bg-sky-600 text-white'
                                : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-100'
                            }`}
                          >
                            {tabItem.label}
                          </button>
                        ))}
                      </div>

                      <div className="max-h-96 overflow-y-auto divide-y divide-stone-100">
                        {filteredNotifs.length > 0 ? (
                          filteredNotifs.map((tb) => {
                            const isAlert = tb.loai === 'VI_PHAM' || tb.loai === 'CANH_BAO'
                            return (
                              <div
                                key={tb.id}
                                onClick={() => markRead(tb)}
                                className={`px-4 py-3 cursor-pointer hover:bg-sky-50/70 transition flex gap-3 items-start ${
                                  !tb.da_doc ? 'bg-sky-50/40' : ''
                                }`}
                              >
                                <div className={`p-1.5 rounded-lg flex-shrink-0 mt-0.5 ${
                                  tb.loai === 'VI_PHAM' ? 'bg-red-100 text-red-600' :
                                  tb.loai === 'CANH_BAO' ? 'bg-amber-100 text-amber-600' :
                                  tb.loai === 'HE_THONG' ? 'bg-emerald-100 text-emerald-600' :
                                  'bg-sky-100 text-sky-600'
                                }`}>
                                  {isAlert ? (
                                    <ExclamationTriangleIcon className="h-4 w-4" />
                                  ) : tb.loai === 'HE_THONG' ? (
                                    <CheckCircleIcon className="h-4 w-4" />
                                  ) : (
                                    <InformationCircleIcon className="h-4 w-4" />
                                  )}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-start justify-between gap-2">
                                    <p className={`text-xs leading-snug ${!tb.da_doc ? 'font-bold text-stone-900' : 'font-semibold text-stone-700'}`}>
                                      {tb.tieu_de}
                                    </p>
                                    {!tb.da_doc && <span className="h-2 w-2 rounded-full bg-sky-600 flex-shrink-0 mt-1" />}
                                  </div>
                                  <p className="text-[11px] text-stone-600 mt-0.5 line-clamp-2">{tb.noi_dung}</p>
                                  <div className="flex items-center justify-between mt-1">
                                    <p className="text-[10px] text-stone-400">
                                      {tb.created_at ? new Date(tb.created_at).toLocaleString('vi-VN') : ''}
                                    </p>
                                    <span className="text-[10px] font-semibold text-sky-700">Xem chi tiết →</span>
                                  </div>
                                </div>
                              </div>
                            )
                          })
                        ) : (
                          <div className="py-10 text-center text-xs text-stone-400">
                            Không có thông báo nào trong mục này.
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {user ? (
                <div className="hidden sm:flex items-center gap-3">
                  <div className="flex flex-col items-end">
                    <p className="text-sm font-semibold text-stone-800 leading-tight">{user.ho_ten || 'Tài khoản'}</p>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full mt-0.5 ${roleColors[user.vai_tro] || 'text-stone-500'}`}>
                      {roleLabel[user.vai_tro] || user.vai_tro}
                    </span>
                  </div>
                  <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-sky-100 to-emerald-100 flex items-center justify-center ring-2 ring-stone-200">
                    <span className="text-sm font-bold text-sky-800">{(user.ho_ten || 'U')[0].toUpperCase()}</span>
                  </div>
                  <button onClick={logout} className="p-2 rounded-xl hover:bg-red-50 hover:text-red-600 transition-colors" title="Đăng xuất">
                    <ArrowRightOnRectangleIcon className="h-5 w-5" />
                  </button>
                </div>
              ) : (
                <div className="hidden sm:flex gap-2">
                  <Link to="/dang-nhap" className="btn-secondary btn-sm">Đăng nhập</Link>
                  <Link to="/dang-ky" className="btn-primary btn-sm">Đăng ký</Link>
                </div>
              )}
              <button className="lg:hidden p-2 rounded-xl hover:bg-stone-100 transition-colors" onClick={() => setOpen(!open)}>
                {open ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {open && (
          <div className="lg:hidden border-t border-stone-100 bg-white/98 px-4 py-4 space-y-1 shadow-lg animate-slide-up">
            {items.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-stone-700 hover:bg-sky-50 hover:text-sky-800 transition-colors font-medium"
              >
                <item.icon className="h-5 w-5 text-sky-600" />
                {item.label}
              </Link>
            ))}
            <div className="pt-3 border-t border-stone-100">
              {user ? (
                <div className="space-y-2">
                  <div className="px-4 py-2">
                    <p className="font-semibold text-stone-800">{user.ho_ten}</p>
                    <p className="text-sm text-stone-500">{roleLabel[user.vai_tro]}</p>
                  </div>
                  <button onClick={() => { logout(); setOpen(false) }} className="w-full text-left px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 font-medium flex items-center gap-2">
                    <ArrowRightOnRectangleIcon className="h-5 w-5" />
                    Đăng xuất
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Link to="/dang-nhap" onClick={() => setOpen(false)} className="flex-1 btn-secondary text-center">Đăng nhập</Link>
                  <Link to="/dang-ky" onClick={() => setOpen(false)} className="flex-1 btn-primary text-center">Đăng ký</Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* ===== MAIN ===== */}
      <main className={wide ? 'flex-1' : 'flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-8'}>
        <Outlet />
      </main>

      {/* ===== FOOTER ===== */}
      {!wide && (
        <footer className="mt-auto border-t border-stone-200 bg-gradient-to-br from-sky-950 via-sky-900 to-emerald-900 text-white no-print">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10">
            <div className="grid md:grid-cols-4 gap-8 text-sm">
              <div className="md:col-span-2">
                <div className="flex items-center gap-3 mb-4">
                  <img
                    src="/images/logo-webgis.jpg"
                    alt="Logo"
                    className="h-10 w-10 rounded-full object-cover ring-2 ring-emerald-400/50"
                  />
                  <div>
                    <p className="font-bold text-white">AquaWatch HCMC</p>
                    <p className="text-xs text-sky-300">Web GIS Environment Monitoring System</p>
                  </div>
                </div>
                <p className="text-white/70 leading-relaxed">
                  Hệ thống Web GIS quản lý và giám sát các điểm xả thải môi trường trên địa bàn TP. Hồ Chí Minh giai đoạn 2020–2026. Đề tài Đồ án chuyên ngành Tin học Môi trường.
                </p>
              </div>

              <div>
                <p className="font-semibold text-sky-200 mb-3">Phân quyền hệ thống</p>
                <div className="space-y-2 text-white/70">
                  <div className="flex items-center gap-2">
                    <ShieldCheckIcon className="h-4 w-4 text-amber-400" />
                    <span>Admin – Lãnh đạo</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ClipboardDocumentCheckIcon className="h-4 w-4 text-emerald-400" />
                    <span>Staff – Cán bộ kiểm tra</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <UserIcon className="h-4 w-4 text-sky-400" />
                    <span>Người dân / Khách</span>
                  </div>
                </div>
              </div>

              <div>
                <p className="font-semibold text-sky-200 mb-3">Thông tin đề tài</p>
                <div className="space-y-1.5 text-white/70 text-xs">
                  <p className="flex items-center gap-2">
                    <Icon icon="carbon:education" className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                    <span>Khoa Công nghệ Thông tin</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Icon icon="carbon:building" className="h-4 w-4 text-sky-400 flex-shrink-0" />
                    <span>ĐH Tài nguyên & Môi trường TP.HCM</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Icon icon="carbon:user-avatar" className="h-4 w-4 text-amber-400 flex-shrink-0" />
                    <span>SV: Nguyễn Hồng Tuyết Nhi</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Icon icon="carbon:id-management" className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                    <span>MSSV: 1250080128</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Icon icon="carbon:calendar" className="h-4 w-4 text-sky-400 flex-shrink-0" />
                    <span>Khoá 2023 – 2027</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-white/50">
              <p>© 2026 AquaWatch HCMC · Trường Đại học Tài nguyên và Môi trường TP.HCM</p>
              <div className="flex items-center gap-4">
                <span>Stack: React.js · FastAPI · PostgreSQL/PostGIS · Leaflet.js</span>
              </div>
            </div>
          </div>
        </footer>
      )}
    </div>
  )
}

export default Layout
