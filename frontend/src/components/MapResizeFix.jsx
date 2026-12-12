import React, { useEffect } from 'react'
import { useMap } from 'react-leaflet'

/**
 * Component "vô hình" fix lỗi bản đồ Leaflet bị xám một phần
 * (tile chưa load đúng kích thước container).
 *
 * Nguyên nhân: React-Leaflet khởi tạo MapContainer khi div cha chưa
 * có kích thước cuối cùng (layout chưa xong / tab ẩn / CSS transition).
 *
 * Cách fix:
 *  - Gọi map.invalidateSize() sau khi mount (delay nhẹ cho layout ổn định)
 *  - Lắng nghe sự kiện resize của window và invalidate lại
 *  - Lắng nghe resize của chính container bằng ResizeObserver
 *    (xử lý cả trường hợp sidebar mở/đóng làm map thay đổi kích thước
 *     mà window không resize)
 *
 * Cách dùng: đặt <MapResizeFix /> làm con trực tiếp của <MapContainer>.
 */
const MapResizeFix = ({ delay = 200 }) => {
  const map = useMap()

  useEffect(() => {
    // 1) Invalidate sau khi component mount + layout ổn định
    const timer = setTimeout(() => {
      map.invalidateSize()
    }, delay)

    // 2) Invalidate khi window resize
    const handleResize = () => map.invalidateSize()
    window.addEventListener('resize', handleResize)

    // 3) Invalidate khi container thay đổi kích thước
    //    (ví dụ: sidebar toggle, card expand, responsive breakpoint)
    let observer = null
    const container = map.getContainer()
    if (container && 'ResizeObserver' in window) {
      observer = new ResizeObserver(() => {
        // debounce nhẹ tránh invalidate quá nhiều lần
        clearTimeout(observer._timer)
        observer._timer = setTimeout(() => map.invalidateSize(), 100)
      })
      observer.observe(container)
    }

    return () => {
      clearTimeout(timer)
      window.removeEventListener('resize', handleResize)
      if (observer) {
        observer.disconnect()
        clearTimeout(observer._timer)
      }
    }
  }, [map, delay])

  return null
}

export default MapResizeFix
