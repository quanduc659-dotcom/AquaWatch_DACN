import React, { useEffect, useState } from 'react'
import api from '../api/client'
import { toast } from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import {
  UsersIcon, UserPlusIcon, ShieldCheckIcon,
  ClipboardDocumentCheckIcon, UserIcon, MagnifyingGlassIcon,
  ArrowPathIcon, TrashIcon, CheckCircleIcon, XMarkIcon
} from '@heroicons/react/24/outline'

const roleBadges = {
  ROLE_ADMIN:     { label: 'Quản trị viên', cls: 'chip-brown', icon: ShieldCheckIcon },
  ROLE_INSPECTOR: { label: 'Cán bộ kiểm tra', cls: 'chip-green', icon: ClipboardDocumentCheckIcon },
  ROLE_CITIZEN:   { label: 'Người dân', cls: 'chip-blue', icon: UserIcon },
}

const UsersPage = () => {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('ALL')
  const [showAdd, setShowAdd] = useState(false)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    ten_dang_nhap: '',
    mat_khau: '',
    ho_ten: '',
    email: '',
    so_dien_thoai: '',
    vai_tro: 'ROLE_INSPECTOR'
  })

  const load = async () => {
    try {
      setLoading(true)
      const res = await api.get('/api/nguoi-dung')
      setUsers(res.data || [])
    } catch {
      toast.error('Không tải được danh sách người dùng')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const tao = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.post('/api/nguoi-dung', form)
      toast.success('Đã tạo tài khoản mới thành công')
      setForm({
        ten_dang_nhap: '', mat_khau: '', ho_ten: '',
        email: '', so_dien_thoai: '', vai_tro: 'ROLE_INSPECTOR'
      })
      setShowAdd(false)
      load()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Không thể tạo tài khoản')
    } finally {
      setSaving(false)
    }
  }

  const doiVaiTro = async (u, vai_tro) => {
    try {
      await api.put(`/api/nguoi-dung/${u.id}`, { vai_tro })
      toast.success(`Đã cập nhật vai trò cho "${u.ho_ten || u.ten_dang_nhap}"`)
      load()
    } catch (err) {
      toast.error(err?.response?.data?.detail || 'Không thể cập nhật vai trò')
    }
  }

  const xoa = async (u) => {
    if (currentUser && u.id === currentUser.id) {
      toast.error('Không thể tự xóa tài khoản đang đăng nhập')
      return
    }
    if (!confirm(`Bạn có chắc muốn xóa tài khoản "${u.ho_ten || u.ten_dang_nhap}"?`)) return
    try {
      await api.delete(`/api/nguoi-dung/${u.id}`)
      toast.success('Đã xóa người dùng')
      load()
    } catch (err) {
      toast.error(err?.response?.data?.detail || 'Không thể xóa tài khoản này')
    }
  }

  const filtered = users.filter(u => {
    if (roleFilter !== 'ALL' && u.vai_tro !== roleFilter) return false
    if (search) {
      const q = search.toLowerCase()
      const match = `${u.ho_ten || ''} ${u.ten_dang_nhap || ''} ${u.email || ''}`.toLowerCase()
      if (!match.includes(q)) return false
    }
    return true
  })

  const stats = {
    total: users.length,
    admin: users.filter(u => u.vai_tro === 'ROLE_ADMIN').length,
    inspector: users.filter(u => u.vai_tro === 'ROLE_INSPECTOR').length,
    citizen: users.filter(u => u.vai_tro === 'ROLE_CITIZEN').length,
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="section-title flex items-center gap-2">
            <UsersIcon className="h-7 w-7 text-sky-700" />
            Quản Trị Người Dùng & Phân Quyền (RBAC)
          </h1>
          <p className="section-subtitle">
            Cấu hình quyền hạn Admin (Lãnh đạo), Staff (Cán bộ kiểm tra) và Citizen (Người dân)
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowAdd(!showAdd)} className="btn-primary btn-sm">
            <UserPlusIcon className="h-4 w-4" />
            <span>Thêm tài khoản</span>
          </button>
          <button onClick={load} className="btn-secondary btn-sm">
            <ArrowPathIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Role Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card text-center !py-3">
          <p className="text-xs text-stone-500 font-medium">Tổng tài khoản</p>
          <p className="text-2xl font-bold text-stone-900 mt-0.5">{stats.total}</p>
        </div>
        <div className="card text-center !py-3">
          <p className="text-xs text-amber-800 font-medium flex items-center justify-center gap-1">
            <ShieldCheckIcon className="h-3.5 w-3.5" /> Quản trị viên
          </p>
          <p className="text-2xl font-bold text-amber-700 mt-0.5">{stats.admin}</p>
        </div>
        <div className="card text-center !py-3">
          <p className="text-xs text-emerald-800 font-medium flex items-center justify-center gap-1">
            <ClipboardDocumentCheckIcon className="h-3.5 w-3.5" /> Cán bộ kiểm tra
          </p>
          <p className="text-2xl font-bold text-emerald-700 mt-0.5">{stats.inspector}</p>
        </div>
        <div className="card text-center !py-3">
          <p className="text-xs text-sky-800 font-medium flex items-center justify-center gap-1">
            <UserIcon className="h-3.5 w-3.5" /> Người dân
          </p>
          <p className="text-2xl font-bold text-sky-700 mt-0.5">{stats.citizen}</p>
        </div>
      </div>

      {/* Add User Modal / Box */}
      {showAdd && (
        <form onSubmit={tao} className="card border-2 border-dashed border-sky-300 bg-sky-50/40 animate-slide-up space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-stone-900 flex items-center gap-2">
              <UserPlusIcon className="h-5 w-5 text-sky-600" />
              Khởi tạo người dùng mới
            </h2>
            <button type="button" onClick={() => setShowAdd(false)} className="text-stone-400 hover:text-stone-600">
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>

          <div className="grid md:grid-cols-3 gap-3">
            <div className="input-group">
              <label className="label-field">Họ và tên <span className="text-red-500">*</span></label>
              <input className="input-field" placeholder="Nguyễn Văn A" value={form.ho_ten}
                onChange={(e) => setForm({ ...form, ho_ten: e.target.value })} required />
            </div>

            <div className="input-group">
              <label className="label-field">Tên đăng nhập <span className="text-red-500">*</span></label>
              <input className="input-field" placeholder="username" value={form.ten_dang_nhap}
                onChange={(e) => setForm({ ...form, ten_dang_nhap: e.target.value })} required />
            </div>

            <div className="input-group">
              <label className="label-field">Mật khẩu <span className="text-red-500">*</span></label>
              <input type="password" className="input-field" placeholder="••••••••" value={form.mat_khau}
                onChange={(e) => setForm({ ...form, mat_khau: e.target.value })} required />
            </div>

            <div className="input-group">
              <label className="label-field">Email</label>
              <input type="email" className="input-field" placeholder="user@example.com" value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>

            <div className="input-group">
              <label className="label-field">Số điện thoại</label>
              <input className="input-field" placeholder="09xx xxx xxx" value={form.so_dien_thoai}
                onChange={(e) => setForm({ ...form, so_dien_thoai: e.target.value })} />
            </div>

            <div className="input-group">
              <label className="label-field">Vai trò (Role)</label>
              <select className="input-field font-semibold" value={form.vai_tro}
                onChange={(e) => setForm({ ...form, vai_tro: e.target.value })}>
                <option value="ROLE_ADMIN">Quản trị viên (ROLE_ADMIN)</option>
                <option value="ROLE_INSPECTOR">Cán bộ kiểm tra (ROLE_INSPECTOR)</option>
                <option value="ROLE_CITIZEN">Người dân (ROLE_CITIZEN)</option>
              </select>
            </div>
          </div>

          <div className="flex gap-2 justify-end pt-2">
            <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary btn-sm">Hủy</button>
            <button type="submit" disabled={saving} className="btn-primary btn-sm">
              {saving ? 'Đang tạo...' : 'Lưu tài khoản'}
            </button>
          </div>
        </form>
      )}

      {/* Filter & Search Bar */}
      <div className="card !p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 w-full max-w-sm">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
          <input
            className="input-field !pl-9 !py-2 !text-sm"
            placeholder="Tìm theo tên, username, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-1.5 self-end sm:self-auto">
          {[
            { id: 'ALL', label: 'Tất cả' },
            { id: 'ROLE_ADMIN', label: 'Admin' },
            { id: 'ROLE_INSPECTOR', label: 'Staff' },
            { id: 'ROLE_CITIZEN', label: 'Dân' },
          ].map((r) => (
            <button
              key={r.id}
              onClick={() => setRoleFilter(r.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                roleFilter === r.id
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card !p-0 overflow-hidden">
        {loading ? (
          <div className="text-center py-12 text-stone-400">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-sky-600 border-t-transparent mx-auto" />
            <p className="mt-2 text-sm">Đang tải danh sách người dùng...</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Họ và tên</th>
                  <th>Username</th>
                  <th>Email / SĐT</th>
                  <th>Phân quyền (RBAC)</th>
                  <th className="text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => {
                  const roleCfg = roleBadges[u.vai_tro] || roleBadges.ROLE_CITIZEN
                  const Icon = roleCfg.icon
                  return (
                    <tr key={u.id}>
                      <td className="font-mono text-stone-400 text-xs">#{u.id}</td>
                      <td>
                        <p className="font-semibold text-stone-900">{u.ho_ten || '—'}</p>
                      </td>
                      <td className="font-mono text-xs text-sky-800 font-bold">{u.ten_dang_nhap}</td>
                      <td className="text-xs text-stone-600">
                        <p>{u.email || 'Chưa có email'}</p>
                        {u.so_dien_thoai && <p className="text-stone-400">{u.so_dien_thoai}</p>}
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <select
                            className="input-field !py-1 !text-xs !w-auto font-medium"
                            value={u.vai_tro}
                            onChange={(e) => doiVaiTro(u, e.target.value)}
                          >
                            <option value="ROLE_ADMIN">Quản trị viên (Admin)</option>
                            <option value="ROLE_INSPECTOR">Cán bộ kiểm tra (Staff)</option>
                            <option value="ROLE_CITIZEN">Người dân (Citizen)</option>
                          </select>
                        </div>
                      </td>
                      <td className="text-right">
                        <button
                          onClick={() => xoa(u)}
                          className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Xóa người dùng"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  )
                })}

                {!filtered.length && (
                  <tr>
                    <td colSpan={6} className="text-center py-10 text-stone-400">
                      {search ? 'Không có tài khoản nào khớp với tìm kiếm.' : 'Chưa có người dùng.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default UsersPage
