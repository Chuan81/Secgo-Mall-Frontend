import { onMounted, onUnmounted, ref } from 'vue'
import { SECKILL_STATUS } from './constants'

export function useSeckillStatus() {
  const now = ref(Date.now())
  let timer
  onMounted(() => {
    timer = setInterval(() => { now.value = Date.now() }, 1000)
  })
  onUnmounted(() => clearInterval(timer))

  return function statusOf(item) {
    if (now.value < new Date(item.start_time).getTime()) return SECKILL_STATUS.UPCOMING
    if (now.value > new Date(item.end_time).getTime()) return SECKILL_STATUS.FINISHED
    return SECKILL_STATUS.ACTIVE
  }
}
