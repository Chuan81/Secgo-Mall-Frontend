<template>
  <el-button
    :type="btnType"
    :disabled="disabled"
    :loading="purchasing"
    @click="handlePurchase"
  >
    {{ btnText }}
  </el-button>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { seckillAPI } from '../../api/seckill'
import { SECKILL_STATUS } from '../../utils/constants'

const props = defineProps({
  seckill: { type: Object, required: true },
})

const emit = defineEmits(['success'])

const router = useRouter()
const purchasing = ref(false)
const rateLimited = ref(false)

const status = computed(() => {
  const now = Date.now()
  const start = new Date(props.seckill.start_time).getTime()
  const end = new Date(props.seckill.end_time).getTime()
  if (now < start) return SECKILL_STATUS.UPCOMING
  if (now > end) return SECKILL_STATUS.FINISHED
  return SECKILL_STATUS.ACTIVE
})

const soldOut = computed(() => (props.seckill.stock ?? 0) <= 0)

const disabled = computed(() => {
  return status.value !== SECKILL_STATUS.ACTIVE || soldOut.value || purchasing.value || rateLimited.value
})

const btnType = computed(() => {
  if (soldOut.value) return 'info'
  switch (status.value) {
    case SECKILL_STATUS.ACTIVE: return 'danger'
    case SECKILL_STATUS.UPCOMING: return 'info'
    default: return ''
  }
})

const btnText = computed(() => {
  if (purchasing.value) return '抢购中...'
  if (rateLimited.value) return '请稍候...'
  if (soldOut.value) return '已抢完'
  switch (status.value) {
    case SECKILL_STATUS.UPCOMING: return '未开始'
    case SECKILL_STATUS.FINISHED: return '已结束'
    default: return '立即抢购'
  }
})

async function handlePurchase() {
  if (disabled.value) return
  purchasing.value = true
  try {
    const result = await seckillAPI.purchase({ seckill_id: props.seckill.seckill_id })
    ElMessage.success('抢购成功，订单正在处理中')
    emit('success', result?.order_id)
    if (result?.order_id) {
      router.push(`/orders/${result.order_id}`)
    }
  } catch (err) {
    if (err.response?.status === 429) {
      rateLimited.value = true
      setTimeout(() => { rateLimited.value = false }, 3000)
    }
    // 其余错误（409 已购买/售罄、503 服务不可用等）已由响应拦截器展示后端文案
  } finally {
    purchasing.value = false
  }
}
</script>
