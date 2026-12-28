import { defineStore } from 'pinia'
import { ref } from 'vue'
import { seckillAPI } from '../api/seckill'
import { toList } from '../utils/pagination'

export const useSeckillStore = defineStore('seckill', () => {
  const activeList = ref([])
  const allList = ref([])
  const loading = ref(false)

  /** 获取当前可参与的秒杀活动 */
  async function fetchActiveList() {
    loading.value = true
    try {
      const data = await seckillAPI.getActiveList()
      activeList.value = toList(data)
      return data
    } finally {
      loading.value = false
    }
  }

  /** 获取全部秒杀活动（admin） */
  async function fetchAllList() {
    loading.value = true
    try {
      const data = await seckillAPI.getAllList()
      allList.value = toList(data)
      return data
    } finally {
      loading.value = false
    }
  }

  /** 创建秒杀活动（admin） */
  async function createSeckill(data) {
    await seckillAPI.create(data)
  }

  /** 秒杀抢购 */
  async function purchase(data) {
    return await seckillAPI.purchase(data)
  }

  return {
    activeList, allList, loading,
    fetchActiveList, fetchAllList, createSeckill, purchase,
  }
})
