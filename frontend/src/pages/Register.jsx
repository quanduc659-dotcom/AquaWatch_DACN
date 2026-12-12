import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { toast } from 'react-hot-toast'
import {
  UserPlusIcon, UserCircleIcon, LockClosedIcon,
  EnvelopeIcon, PhoneIcon, IdentificationIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline'

const Register = () => {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    ten_dang_nhap: '',
    mat_khau: '',
    ho_ten: '',
    email: '',
    so_dien_thoai: '',
  })
  const [loading, setLoading] = useState(false)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const onSubmit = async (e) => {
    e.preventDefault()

    if (form.mat_khau.length < 6) {
      toast.error('Mật khẩu tối thiểu 6 ký tự!')
      return
    }

    setLoading(true)
    try {
      await register({
        ten_dang_nhap: form.ten_dang_nhap.trim(),
        mat_khau: form.mat_khau,
        ho_ten: form.ho_ten.trim(),
        email: form.email.trim() || null,
        so_dien_thoai: form.so_dien_thoai.trim() || null,
      })
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Không thể đăng ký tài khoản. Tên đăng nhập có thể đã tồn tại.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto py-4 animate-fade-in">
      <div className="card shadow-xl border border-stone-200/80">
        <div className="text-center">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-600 to-green-700 flex items-center justify-center text-white shadow-md mb-3">
            <UserPlusIcon className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold text-stone-900 tracking-tight">Đăng Ký Tài Khoản</h1>
          <p className="text-xs text-stone-500 mt-1">
            Gia nhập cộng đồng giám sát và bảo vệ môi trường TP.HCM
          </p>
        </div>

        <form onSubmit={onSubmit} className="mt-6 space-y-3.5">
          <div className="input-group">
            <label className="label-field">Họ và tên <span className="text-red-500">*</span></label>
            <div className="relative">
              <IdentificationIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400" />
              <input
                className="input-field !pl-10"
                placeholder="Nguyễn Văn A"
                value={form.ho_ten}
                onChange={set('ho_ten')}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label className="label-field">Tên đăng nhập <span className="text-red-500">*</span></label>
            <div className="relative">
              <UserCircleIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400" />
              <input
                className="input-field !pl-10"
                placeholder="nguyenvana"
                value={form.ten_dang_nhap}
                onChange={set('ten_dang_nhap')}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label className="label-field">Mật khẩu (≥ 6 ký tự) <span className="text-red-500">*</span></label>
            <div className="relative">
              <LockClosedIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400" />
              <input
                type="password"
                className="input-field !pl-10"
                placeholder="••••••••"
                value={form.mat_khau}
                onChange={set('mat_khau')}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label className="label-field">Email nhận phản hồi</label>
            <div className="relative">
              <EnvelopeIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400" />
              <input
                type="email"
                className="input-field !pl-10"
                placeholder="vana@example.com"
                value={form.email}
                onChange={set('email')}
              />
            </div>
          </div>

          <div className="input-group">
            <label className="label-field">Số điện thoại</label>
            <div className="relative">
              <PhoneIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400" />
              <input
                type="tel"
                className="input-field !pl-10"
                placeholder="0912 345 678"
                value={form.so_dien_thoai}
                onChange={set('so_dien_thoai')}
              />
            </div>
          </div>

          <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 text-xs text-emerald-800 space-y-1">
            <p className="font-semibold flex items-center gap-1">
              <CheckCircleIcon className="h-4 w-4 text-emerald-600" />
              Quyền hạn tài khoản:
            </p>
            <p>• Gửi phản ánh kèm tọa độ GPS và ảnh hiện trường</p>
            <p>• Theo dõi trạng thái giải quyết sự cố môi trường</p>
            <p>• Tra cứu bản đồ đa lớp và chuỗi dữ liệu 2020 – 2026</p>
          </div>

          <button
            type="submit"
            className="btn-success w-full py-3 shadow-md mt-2"
            disabled={loading}
          >
            {loading ? 'Đang tạo tài khoản...' : 'Tạo Tài Khoản Mới'}
          </button>
        </form>

        <p className="text-xs text-center mt-5 text-stone-600 pt-3 border-t border-stone-100">
          Đã có tài khoản?{' '}
          <Link to="/dang-nhap" className="text-sky-700 font-bold hover:underline">
            Đăng nhập ngay
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Register
