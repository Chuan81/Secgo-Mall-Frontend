import { defineStore } from 'pinia'
import { ref } from 'vue'
import { orderAPI } from '../api/order'
import { toList, toTotal } from '../utils/pagination'

export const useOrderStore = defineStore('order', () => {
  const orderList = ref([])
  const total = ref(0)
  const currentOrder = ref(null)
  const loading = ref(false)

  // 个人订单和管理页共享列表，只接受最近一次查询的结果。
  let listRequest = 0
  async function fetchList(request) {
    const id = ++listRequest
    loading.value = true
    orderList.value = []
    total.value = 0
    try {
      const data = await request()
      if (id !== listRequest) return
      orderList.value = toList(data)
      total.value = toTotal(data)
      return data
    } catch (error) {
      if (id === listRequest) throw error
    } finally {
      if (id === listRequest) loading.value = false
    }
  }

  /** 获取当前用户订单列表 */
  const fetchMyOrders = (params = { page: 1, size: 10 }) =>
    fetchList(() => orderAPI.getMyOrders(params))

  /** 获取订单详情 */
  const fetchOrderDetail = async (id) => {
    const data = await orderAPI.getDetail(id)
    currentOrder.value = data
    return data
  }

  /** 取消订单 */
  const cancelOrder = async (data) => {
    await orderAPI.cancel(data)
  }

  /** 模拟支付 */
  const payCallback = async (data) => {
    await orderAPI.payCallback(data)
  }

  /** 管理员退款 */
  const refundOrder = async (data) => {
    await orderAPI.refund(data)
  }

  /** 管理员按用户 ID 查询订单 */
  const fetchOrdersByUserId = (userId, params) =>
    fetchList(() => orderAPI.getOrdersByUserId(userId, params))

  return {
    orderList, total, currentOrder, loading,
    fetchMyOrders, fetchOrderDetail, cancelOrder, payCallback, refundOrder, fetchOrdersByUserId,
  }
})
