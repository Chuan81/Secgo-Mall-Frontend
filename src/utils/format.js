/**
 * 格式化价格（后端以元为单位，保留两位小数）
 * @param {number} price - 以元为单位的价格
 * @returns {string} 格式化后的价格字符串
 */
export function formatPrice(price) {
  if (price == null) return '0.00'
  return Number(price).toFixed(2)
}

/**
 * 格式化日期时间
 * @param {string|Date} date - 日期字符串或 Date 对象
 * @returns {string} 格式化后的日期字符串
 */
export function formatDateTime(date) {
  if (!date) return '-'
  const d = new Date(date)
  if (isNaN(d.getTime())) return '-'
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  const seconds = String(d.getSeconds()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

/**
 * 格式化秒杀倒计时
 * @param {number} seconds - 剩余秒数
 * @returns {string} 格式化后的倒计时字符串
 */
export function formatCountdown(seconds) {
  if (seconds <= 0) return '已开始'
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (h > 0) return `${h}时${m}分${s}秒`
  if (m > 0) return `${m}分${s}秒`
  return `${s}秒`
}
