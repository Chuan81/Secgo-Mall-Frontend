import { defineStore } from 'pinia'
import { ref } from 'vue'
import { orderAPI } from '../api/order'
import { toList, toTotal } from '../utils/pagination'

export const useOrderStore = defineStore('order', () => {
  const orderList = ref([])
  const total = ref(0)
  const currentOrder = ref(null)
  const loading = ref(false)

  /** 获取当前用户订单列表 */
  const fetchMyOrders = async (params = { page: 1, size: 10 }) => {
    loading.value = true
    try {
      const data = await orderAPI.getMyOrders(params)
      orderList.value = toList(data)
      total.value = toTotal(data)
      return data
    } finally {
      loading.value = false
    }
  }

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
  const fetchOrdersByUserId = async (userId, params) => {
    loading.value = true
    try {
      const data = await orderAPI.getOrdersByUserId(userId, params)
      orderList.value = toList(data)
      total.value = toTotal(data)
      return data
    } finally {
      loading.value = false
    }
  }

  return {
    orderList, total, currentOrder, loading,
    fetchMyOrders, fetchOrderDetail, cancelOrder, payCallback, refundOrder, fetchOrdersByUserId,
  }
})
