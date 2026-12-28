import { createApp } from 'vue'
import { createPinia } from 'pinia'
import {
  ElAlert, ElAvatar, ElButton, ElCard, ElCol, ElDivider, ElEmpty, ElForm, ElFormItem,
  ElIcon, ElInput, ElInputNumber, ElLoading, ElProgress, ElResult, ElRow, ElSkeleton, ElTag,
} from 'element-plus'
import 'element-plus/es/components/icon/style/css'
import 'element-plus/es/components/button/style/css'
import 'element-plus/es/components/form/style/css'
import 'element-plus/es/components/form-item/style/css'
import 'element-plus/es/components/input/style/css'
import 'element-plus/es/components/message/style/css'
import 'element-plus/es/components/card/style/css'
import 'element-plus/es/components/row/style/css'
import 'element-plus/es/components/col/style/css'
import 'element-plus/es/components/avatar/style/css'
import 'element-plus/es/components/divider/style/css'
import 'element-plus/es/components/tag/style/css'
import 'element-plus/es/components/skeleton/style/css'
import 'element-plus/es/components/progress/style/css'
import 'element-plus/es/components/empty/style/css'
import 'element-plus/es/components/result/style/css'
import 'element-plus/es/components/alert/style/css'
import 'element-plus/es/components/dropdown/style/css'
import 'element-plus/es/components/dropdown-item/style/css'
import 'element-plus/es/components/dropdown-menu/style/css'
import 'element-plus/es/components/loading/style/css'
import 'element-plus/es/components/input-number/style/css'
import 'element-plus/es/components/pagination/style/css'
import 'element-plus/es/components/table/style/css'
import 'element-plus/es/components/table-column/style/css'
import 'element-plus/es/components/message-box/style/css'
import 'element-plus/es/components/date-picker/style/css'
import 'element-plus/es/components/time-picker/style/css'
import App from './App.vue'
import router from './router'

const app = createApp(App)

// 表格、分页、下拉菜单和日期选择器随使用它们的路由加载。
for (const component of [
  ElAlert, ElAvatar, ElButton, ElCard, ElCol, ElDivider, ElEmpty, ElForm, ElFormItem,
  ElIcon, ElInput, ElInputNumber, ElProgress, ElResult, ElRow, ElSkeleton, ElTag,
]) {
  app.component(component.name, component)
}
app.use(ElLoading)
app.use(createPinia())
app.use(router)
app.mount('#app')
