import { defineStore } from 'pinia'
import { ref } from 'vue'
import { productAPI } from '../api/product'
import { toList, toTotal } from '../utils/pagination'

export const useProductStore = defineStore('product', () => {
  const productList = ref([])
  const total = ref(0)
  const currentProduct = ref(null)
  const loading = ref(false)
  let listRequest = 0

  /** 获取商品列表 */
  const fetchProducts = async (params = { page: 1, size: 10 }) => {
    const id = ++listRequest
    loading.value = true
    try {
      const data = await productAPI.getList(params)
      if (id !== listRequest) return
      productList.value = toList(data)
      total.value = toTotal(data)
      return data
    } catch (error) {
      if (id === listRequest) throw error
    } finally {
      if (id === listRequest) loading.value = false
    }
  }

  /** 获取商品详情 */
  const fetchProductDetail = async (id) => {
    const data = await productAPI.getDetail(id)
    currentProduct.value = data
    return data
  }

  /** 创建商品 */
  const createProduct = async (data) => {
    await productAPI.create(data)
  }

  /** 更新商品 */
  const updateProduct = async (data) => {
    await productAPI.update(data)
  }

  /** 删除商品 */
  const deleteProduct = async (data) => {
    await productAPI.remove(data)
  }

  return {
    productList, total, currentProduct, loading,
    fetchProducts, fetchProductDetail, createProduct, updateProduct, deleteProduct,
  }
})
