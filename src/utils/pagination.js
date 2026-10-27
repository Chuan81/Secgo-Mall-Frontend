// 后端分页响应统一为 { list, total, page, size }，
// 兼容历史上直接返回数组的接口。
export function toList(data) {
  if (Array.isArray(data)) return data
  return data?.list || []
}

export function toTotal(data) {
  if (Array.isArray(data)) return data.length
  return data?.total || 0
}
