import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Protected = ({ roles, children }) => {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    return <Navigate to="/dang-nhap" replace state={{ from: location.pathname }} />
  }
  if (roles && !roles.includes(user.vai_tro)) {
    return <Navigate to="/" replace />
  }
  return children
}

export default Protected
