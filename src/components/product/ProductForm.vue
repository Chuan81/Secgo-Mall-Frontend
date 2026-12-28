<template>
  <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
    <el-form-item label="商品名称" prop="name">
      <el-input v-model="form.name" placeholder="请输入商品名称" maxlength="100" />
    </el-form-item>
    <el-form-item label="商品描述" prop="description">
      <el-input v-model="form.description" type="textarea" :rows="4" placeholder="请输入商品描述" />
    </el-form-item>
    <el-form-item label="价格" prop="price">
      <el-input-number v-model="form.price" :min="0.01" :max="99999999.99" :precision="2" :step="10" />
    </el-form-item>
    <el-form-item label="库存" prop="stock">
      <el-input-number v-model="form.stock" :min="0" :max="2147483647" :precision="0" :step="10" />
    </el-form-item>
    <el-form-item>
      <el-button type="primary" :loading="loading" :disabled="isEdit && !original" @click="handleSubmit">
        {{ isEdit ? '保存修改' : '创建商品' }}
      </el-button>
      <el-button @click="$router.back()">取消</el-button>
    </el-form-item>
  </el-form>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { productAPI } from '../../api/product'

const props = defineProps({
  /** 编辑模式时传入商品 ID */
  productId: { type: Number, default: null },
})
const emit = defineEmits(['success'])

const formRef = ref(null)
const loading = ref(false)
const isEdit = !!props.productId
const original = ref(null)

const form = reactive({
  name: '',
  description: '',
  price: undefined,
  stock: undefined,
})

const rules = {
  name: [{ required: true, message: '请输入商品名称', trigger: 'blur' }],
  price: [{ required: true, message: '请输入价格', trigger: 'blur' }],
  stock: [{ required: true, message: '请输入库存', trigger: 'blur' }],
}

// 编辑模式时加载商品数据
onMounted(async () => {
  if (isEdit) {
    try {
      const data = await productAPI.getDetail(props.productId)
      form.name = data.name || ''
      form.description = data.description || ''
      form.price = data.price
      form.stock = data.stock
      original.value = { ...form }
    } catch {
      ElMessage.error('加载商品信息失败')
    }
  }
})

async function handleSubmit() {
  if (loading.value || (isEdit && !original.value)) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  loading.value = true
  try {
    if (isEdit) {
      // 编辑期间可能已有订单扣减库存，不能把打开表单时的库存写回。
      const changes = Object.fromEntries(
        Object.entries(form).filter(([key, value]) => value !== original.value[key])
      )
      if (!Object.keys(changes).length) {
        emit('success')
        return
      }
      await productAPI.update({ product_id: props.productId, ...changes })
      ElMessage.success('修改成功')
    } else {
      await productAPI.create({
        name: form.name,
        description: form.description,
        price: form.price,
        stock: form.stock,
      })
      ElMessage.success('创建成功')
    }
    emit('success')
  } catch {
    // 错误已在拦截器中处理
  } finally {
    loading.value = false
  }
}
</script>
