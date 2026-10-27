import request from './index'

export const orderAPI = {
  /** 获取当前用户订单列表 */
  getMyOrders(params) {
    return request.get('/api/order/list', { params })
  },

  /** 获取订单详情 */
  getDetail(id) {
    return request.get(`/api/order/info/${id}`)
  },

  /** 取消订单 */
  cancel(data) {
    return request.post('/api/order/cancel', data)
  },

  /** 模拟支付回调 */
  payCallback(data) {
    return request.post('/api/pay/callback', data)
  },

  /** 管理员退款 */
  refund(data) {
    return request.post('/api/order/refund', data)
  },

  /** 管理员根据用户 ID 获取订单列表 */
  getOrdersByUserId(userId, params) {
    return request.get(`/api/order/list/${userId}`, { params })
  },
}
