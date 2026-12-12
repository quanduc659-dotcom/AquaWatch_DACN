import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { toast } from 'react-hot-toast'
import {
  ShieldCheckIcon, ClipboardDocumentCheckIcon, UserIcon,
  EyeIcon, EyeSlashIcon, ArrowRightOnRectangleIcon,
  LockClosedIcon, UserCircleIcon, SparklesIcon
} from '@heroicons/react/24/outline'

const Login = () => {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ ten_dang_nhap: '', mat_khau: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await login(form.ten_dang_nhap, form.mat_khau)
      navigate(location.state?.from || '/')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Sai tên đăng nhập hoặc mật khẩu!')
    } finally {
      setLoading(false)
    }
  }

  // Đăng nhập nhanh tài khoản mẫu phục vụ báo cáo / chấm điểm
  const handleQuickLogin = async (username, password) => {
    setForm({ ten_dang_nhap: username, mat_khau: password })
    setLoading(true)
    try {
      await login(username, password)
      navigate(location.state?.from || '/')
    } catch {
      // Nếu tài khoản mẫu chưa có trong DB, điền vào form để người dùng thấy
      toast.error(`Chưa tìm thấy tài khoản ${username}. Bạn có thể tạo tài khoản qua trang Đăng ký hoặc nạp dữ liệu mẫu.`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto py-4 animate-fade-in">
      <div className="card shadow-xl border border-stone-200/80">
        {/* Header Icon */}
        <div className="text-center">
          <div className="relative mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-600 via-emerald-600 to-amber-700 flex items-center justify-center shadow-lg mb-3">
            <svg className="h-9 w-9 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
            </svg>
            <span className="absolute -top-1 -right-1 h-3.5 w-3.5 bg-emerald-400 rounded-full border-2 border-white" />
          </div>
          <h1 className="text-2xl font-bold text-stone-900 tracking-tight">Đăng Nhập Hệ Thống</h1>
          <p className="text-xs text-stone-500 mt-1">
            AquaWatch HCMC · Phân quyền Quản trị, Cán bộ & Cộng đồng
          </p>
        </div>

        {/* Quick Demo Login Buttons */}
        <div className="mt-5 p-3 rounded-2xl bg-stone-50 border border-stone-200/70 space-y-2">
          <p className="text-[11px] font-bold text-stone-500 uppercase tracking-wider flex items-center gap-1">
            <SparklesIcon className="h-3.5 w-3.5 text-amber-600" />
            Đăng nhập nhanh (Dành cho hội đồng & người dùng thử):
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => handleQuickLogin('admin', 'admin123')}
              className="p-2 rounded-xl bg-white border border-stone-200 hover:border-amber-400 hover:bg-amber-50 text-left transition-all group"
            >
              <div className="flex items-center gap-1.5">
                <ShieldCheckIcon className="h-4 w-4 text-amber-700 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-bold text-stone-800">Admin</span>
              </div>
              <p className="text-[10px] text-stone-400 mt-0.5">admin / admin123</p>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('inspector', 'inspector123')}
              className="p-2 rounded-xl bg-white border border-stone-200 hover:border-emerald-400 hover:bg-emerald-50 text-left transition-all group"
            >
              <div className="flex items-center gap-1.5">
                <ClipboardDocumentCheckIcon className="h-4 w-4 text-emerald-700 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-bold text-stone-800">Staff</span>
              </div>
              <p className="text-[10px] text-stone-400 mt-0.5">inspector / 123</p>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('citizen', 'citizen123')}
              className="p-2 rounded-xl bg-white border border-stone-200 hover:border-sky-400 hover:bg-sky-50 text-left transition-all group"
            >
              <div className="flex items-center gap-1.5">
                <UserIcon className="h-4 w-4 text-sky-700 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-bold text-stone-800">Dân</span>
              </div>
              <p className="text-[10px] text-stone-400 mt-0.5">citizen / 123</p>
            </button>
          </div>
        </div>

        {/* Standard Form */}
        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          <div className="input-group">
            <label className="label-field">Tên đăng nhập</label>
            <div className="relative">
              <UserCircleIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400" />
              <input
                className="input-field !pl-10"
                placeholder="Nhập username"
                value={form.ten_dang_nhap}
                onChange={(e) => setForm({ ...form, ten_dang_nhap: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label className="label-field">Mật khẩu</label>
            <div className="relative">
              <LockClosedIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400" />
              <input
                type={showPass ? 'text' : 'password'}
                className="input-field !pl-10 !pr-10"
                placeholder="Nhập mật khẩu"
                value={form.mat_khau}
                onChange={(e) => setForm({ ...form, mat_khau: e.target.value })}
                required
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
              >
                {showPass ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn-primary w-full py-3 shadow-md"
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                <span>Đang xác thực...</span>
              </>
            ) : (
              <>
                <ArrowRightOnRectangleIcon className="h-5 w-5" />
                <span>Đăng Nhập</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-stone-100 flex flex-col items-center gap-2 text-xs text-stone-600">
          <p>
            Chưa có tài khoản?{' '}
            <Link to="/dang-ky" className="text-sky-700 font-bold hover:underline">
              Đăng ký tài khoản người dân
            </Link>
          </p>
          <Link to="/" className="text-stone-500 hover:text-stone-800 hover:underline">
            ← Quay lại trang chủ (Xem bản đồ không cần tài khoản)
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Login
