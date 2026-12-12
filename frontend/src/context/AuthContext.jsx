import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import api from '../api/client'
import { toast } from 'react-hot-toast'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('webgis_user') || 'null')
    } catch {
      return null
    }
  })

  useEffect(() => {
    const onExpired = () => {
      setUser(null)
      toast.error('Phiên đăng nhập đã hết hạn hoặc không hợp lệ, vui lòng đăng nhập lại!')
    }
    window.addEventListener('auth:expired', onExpired)
    return () => window.removeEventListener('auth:expired', onExpired)
  }, [])

  const saveSession = (data) => {
    const profile = {
      id: data.user_id,
      vai_tro: data.vai_tro,
      ho_ten: data.ho_ten,
      token: data.access_token,
    }
    localStorage.setItem('webgis_token', data.access_token)
    localStorage.setItem('webgis_user', JSON.stringify(profile))
    setUser(profile)
    return profile
  }

  const login = async (ten_dang_nhap, mat_khau) => {
    const { data } = await api.post('/api/auth/login', { ten_dang_nhap, mat_khau })
    saveSession(data)
    toast.success('Đăng nhập thành công')
    return data
  }

  const register = async (payload) => {
    const { data } = await api.post('/api/auth/register', payload)
    saveSession(data)
    toast.success('Đăng ký thành công')
    return data
  }

  const logout = () => {
    localStorage.removeItem('webgis_token')
    localStorage.removeItem('webgis_user')
    setUser(null)
    toast.success('Đã đăng xuất')
  }

  const hasRole = (...roles) => !!user && roles.includes(user.vai_tro)
  const isStaff = hasRole('ROLE_ADMIN', 'ROLE_INSPECTOR')
  const isAdmin = hasRole('ROLE_ADMIN')

  const value = useMemo(
    () => ({ user, login, register, logout, hasRole, isStaff, isAdmin }),
    [user]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
