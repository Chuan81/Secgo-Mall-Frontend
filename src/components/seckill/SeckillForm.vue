<template>
  <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
    <el-form-item label="秒杀名称" prop="name">
      <el-input v-model="form.name" maxlength="200" placeholder="请输入秒杀活动名称" />
    </el-form-item>
    <el-form-item label="关联商品ID" prop="product_id">
      <el-input-number v-model="form.product_id" :min="1" :precision="0" />
    </el-form-item>
    <el-form-item label="秒杀价格" prop="price">
      <el-input-number v-model="form.price" :min="0.01" :max="99999999.99" :precision="2" :step="1" />
    </el-form-item>
    <el-form-item label="秒杀库存" prop="stock">
      <el-input-number v-model="form.stock" :min="1" :max="2147483647" :precision="0" :step="10" />
    </el-form-item>
    <el-form-item label="开始时间" prop="start_time">
      <el-date-picker
        v-model="form.start_time"
        type="datetime"
        placeholder="选择开始时间"
        value-format="x"
      />
    </el-form-item>
    <el-form-item label="结束时间" prop="end_time">
      <el-date-picker
        v-model="form.end_time"
        type="datetime"
        placeholder="选择结束时间"
        value-format="x"
      />
    </el-form-item>
    <el-form-item>
      <el-button type="primary" :loading="loading" @click="handleSubmit">创建秒杀</el-button>
      <el-button @click="$router.back()">取消</el-button>
    </el-form-item>
  </el-form>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElDatePicker, ElMessage } from 'element-plus'
import { seckillAPI } from '../../api/seckill'

const emit = defineEmits(['success'])
const formRef = ref(null)
const loading = ref(false)

const form = reactive({
  name: '',
  product_id: undefined,
  price: undefined,
  stock: undefined,
  start_time: '',
  end_time: '',
})

const rules = {
  name: [{ required: true, message: '请输入秒杀名称', trigger: 'blur' }],
  product_id: [{ required: true, message: '请输入商品ID', trigger: 'blur' }],
  price: [{ required: true, message: '请输入秒杀价格', trigger: 'blur' }],
  stock: [{ required: true, message: '请输入秒杀库存', trigger: 'blur' }],
  start_time: [{ required: true, message: '请选择开始时间', trigger: 'blur' }],
  end_time: [{ required: true, message: '请选择结束时间', trigger: 'blur' }],
}

async function handleSubmit() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  loading.value = true
  try {
    await seckillAPI.create({
      name: form.name,
      product_id: form.product_id,
      price: form.price,
      stock: form.stock,
      start_time: Math.floor(Number(form.start_time) / 1000),
      end_time: Math.floor(Number(form.end_time) / 1000),
    })
    ElMessage.success('创建秒杀成功')
    emit('success')
  } catch {
    // 错误已在拦截器中处理
  } finally {
    loading.value = false
  }
}
</script>
