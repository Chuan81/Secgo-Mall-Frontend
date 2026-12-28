import { after, beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { setImmediate as flush } from 'node:timers/promises'
import { createServer } from 'vite'
import { createPinia, setActivePinia } from 'pinia'
import { createRenderer, ssrContextKey } from 'vue'
import { ElMessage } from 'element-plus'
import { routerKey, routeLocationKey } from 'vue-router'

// Run the app modules without a browser or a live backend.
const server = await createServer({
  server: { middlewareMode: true, ws: false, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
  plugins: [{
    name: 'memory-history',
    transform(code, id) {
      if (id.endsWith('/src/router/index.js')) return code.replaceAll('createWebHistory', 'createMemoryHistory')
    },
  }],
})
after(() => server.close())
const load = path => server.ssrLoadModule('/src/' + path)
const { default: router } = await load('router/index.js')
const { default: request } = await load('api/index.js')
const { useAuthStore } = await load('stores/useAuthStore.js')
const { useOrderStore } = await load('stores/useOrderStore.js')
const storage = new Map()
Object.defineProperty(globalThis, 'localStorage', { value: {
  getItem: key => storage.get(key),
  setItem: (key, value) => storage.set(key, value),
  removeItem: key => storage.delete(key),
}})
const admin = { uid: 1, username: 'admin', role: 'admin' }
beforeEach(t => {
  t.mock.method(ElMessage, 'success', () => {})
  t.mock.method(ElMessage, 'error', () => {})
  t.mock.method(ElMessage, 'warning', () => {})
  storage.clear()
  storage.set('token', 'saved')
  setActivePinia(createPinia())
  request.defaults.adapter = async () => ({ data: { data: admin } })
})

test('refreshing an admin route waits for the saved session', async () => {
  await router.push('/orders/manage')
  assert.equal(router.currentRoute.value.path, '/orders/manage')
})

test('401 clears both session stores before redirecting', { timeout: 3000 }, async () => {
  const auth = useAuthStore()
  await auth.initializeAuth()
  await router.push('/orders')
  request.defaults.adapter = async config => { throw { config, response: { status: 401 } } }
  const navigation = new Promise(resolve => {
    const remove = router.afterEach(() => { remove(); resolve() })
  })
  await assert.rejects(request.get('/api/order/list'))
  await navigation
  assert.equal(auth.isLoggedIn, false)
  assert.equal(auth.userInfo, null)
  assert.equal(storage.has('token'), false)
  assert.equal(router.currentRoute.value.path, '/login')
})

test('seckill store loads paginated activities', async () => {
  const { useSeckillStore } = await load('stores/useSeckillStore.js')
  request.defaults.adapter = async () => ({ data: { data: { list: [{ seckill_id: 1 }] } } })
  const store = useSeckillStore()
  await store.fetchActiveList()
  assert.equal(store.activeList[0].seckill_id, 1)
})

// Mount setup and lifecycle hooks without rendering Element Plus.
async function mount(t, path, props = {}) {
  const { default: component } = await load(path)
  const renderer = createRenderer({ createComment: () => ({}), insert() {}, remove() {} })
  const app = renderer.createApp({ ...component, render: () => null }, props)
  app.provide(ssrContextKey, {})
  app.provide(routerKey, router)
  app.provide(routeLocationKey, router.currentRoute.value)
  const vm = app.mount({})
  let mounted = true
  function unmount() {
    if (mounted) app.unmount()
    mounted = false
  }
  t.after(unmount)
  return Object.assign(vm.$.setupState, { $unmount: unmount })
}

test('purchase button follows start and end without a reload', async t => {
  t.mock.timers.enable({ apis: ['Date', 'setInterval'], now: 1000 })
  const button = await mount(t, 'components/seckill/PurchaseButton.vue', {
    seckill: { stock: 2, start_time: 2000, end_time: 3000 },
  })
  assert.equal(button.disabled, true)
  t.mock.timers.tick(1000)
  assert.equal(button.disabled, false)
  t.mock.timers.tick(2000)
  assert.equal(button.disabled, true)
})

test('switching the queried user starts on page one', async t => {
  const store = useOrderStore()
  const query = t.mock.method(store, 'fetchOrdersByUserId', async () => {})
  const view = await mount(t, 'views/OrderManageView.vue')
  view.page = 3
  view.searchUserId = 5
  await view.searchByUser()
  assert.deepEqual(query.mock.calls[0].arguments, [5, { page: 1, size: 10 }])
  view.searchUserId = 9
  view.page = 2
  await view.loadData()
  assert.deepEqual(query.mock.calls[1].arguments, [5, { page: 2, size: 10 }])
})

test('login uses the returned profile and an old 401 cannot end the new session', async () => {
  const auth = useAuthStore()
  const pending = Promise.withResolvers()
  request.defaults.adapter = async config => {
    if (config.url === '/api/order/list') {
      await pending.promise
      throw { config, response: { status: 401 } }
    }
    assert.equal(config.url, '/api/user/login')
    return { data: { data: { ...admin, token: 'new' } } }
  }
  const old = request.get('/api/order/list')
  await flush()
  await auth.login({})
  pending.resolve()
  await assert.rejects(old)
  assert.equal(auth.isAdmin, true)
  assert.equal(storage.get('token'), 'new')
})

test('only the owner can pay or cancel a pending order in either view', async t => {
  await useAuthStore().initializeAuth()
  const row = { user_id: 2, status: 0 }
  request.defaults.adapter = async () => ({ data: { data: row } })
  const table = await mount(t, 'components/order/OrderTable.vue')
  const detail = await mount(t, 'views/OrderDetailView.vue')
  await flush()
  for (const [user_id, status, allowed] of [[2, 0, false], [1, 0, true], [1, 1, false]]) {
    Object.assign(detail.order, { user_id, status })
    assert.equal(table.canPayOrCancel(detail.order), allowed)
    assert.equal(detail.canPayOrCancel, allowed)
  }
})

test('retrying a failed order detail request resumes polling', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  let calls = 0
  request.defaults.adapter = async () => {
    if (++calls === 1) throw new Error('offline')
    return { data: { data: { status: calls === 2 ? -1 : 0 } } }
  }
  const detail = await mount(t, 'views/OrderDetailView.vue')
  await flush()
  assert.ok(detail.error)
  await detail.loadData()
  t.mock.timers.tick(1000)
  await flush()
  assert.equal(detail.order.status, 0)
})

test('a late order response cannot restart polling after unmount', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const response = Promise.withResolvers()
  const adapter = t.mock.fn(() => response.promise)
  request.defaults.adapter = adapter
  const detail = await mount(t, 'views/OrderDetailView.vue')
  detail.$unmount()
  response.resolve({ data: { data: { status: -1 } } })
  await flush()
  t.mock.timers.tick(1000)
  await flush()
  assert.equal(adapter.mock.callCount(), 1)
})

test('a late admin search cannot overwrite the personal orders list', async () => {
  const store = useOrderStore()
  const delayed = Promise.withResolvers()
  request.defaults.adapter = config => config.url.endsWith('/2')
    ? delayed.promise
    : Promise.resolve({ data: { data: [{ user_id: 1 }] } })
  const old = store.fetchOrdersByUserId(2)
  await store.fetchMyOrders()
  delayed.resolve({ data: { data: [{ user_id: 2 }] } })
  await old
  assert.equal(store.orderList[0].user_id, 1)
})

test('editing a product name does not send stale stock back to the server', async t => {
  const updates = []
  request.defaults.adapter = async config => {
    if (config.method === 'put') updates.push(JSON.parse(config.data))
    return { data: { data: { name: 'before', price: 20, stock: 8 } } }
  }
  const view = await mount(t, 'components/product/ProductForm.vue', { productId: 44 })
  await flush()
  view.formRef = { validate: async () => true }
  view.form.name = 'after'
  await view.handleSubmit()
  assert.deepEqual(updates, [{ product_id: 44, name: 'after' }])
})

test('activity dates are sent in whole seconds', async t => {
  let payload
  request.defaults.adapter = async config => {
    payload = JSON.parse(config.data)
    return { data: { data: {} } }
  }
  const view = await mount(t, 'components/seckill/SeckillForm.vue')
  view.formRef = { validate: async () => true }
  Object.assign(view.form, { start_time: '1700000000123', end_time: '1700003600999' })
  await view.handleSubmit()
  assert.equal(payload.start_time, 1700000000)
  assert.equal(payload.end_time, 1700003600)
})

test('a slow product page cannot replace a newer page', async () => {
  const { useProductStore } = await load('stores/useProductStore.js')
  const store = useProductStore()
  const first = Promise.withResolvers()
  request.defaults.adapter = config => config.params.page === 1
    ? first.promise
    : Promise.resolve({ data: { data: { list: [{ product_id: 13 }], total: 13 } } })
  const old = store.fetchProducts({ page: 1, size: 12 })
  await store.fetchProducts({ page: 2, size: 12 })
  first.resolve({ data: { data: { list: [{ product_id: 1 }], total: 13 } } })
  await old
  assert.equal(store.productList[0].product_id, 13)
})

test('401 after local storage is cleared also resets the active tab', async () => {
  const auth = useAuthStore()
  await auth.initializeAuth()
  storage.clear()
  request.defaults.adapter = async config => { throw { config, response: { status: 401 } } }
  await assert.rejects(request.get('/api/order/list'))
  assert.equal(auth.isLoggedIn, false)
})

for (const [name, destination] of [['Login', '/'], ['Register', '/login']]) {
  test(`${name} ignores repeat submissions during validation and the request`, async t => {
    storage.clear()
    const replace = t.mock.method(router, 'replace', async () => {})
    const validation = Promise.withResolvers()
    const response = Promise.withResolvers()
    const validate = t.mock.fn(() => validation.promise)
    const adapter = t.mock.fn(() => response.promise)
    request.defaults.adapter = adapter
    const view = await mount(t, `views/${name}View.vue`)
    view.formRef = { validate }
    const submit = view[`handle${name}`]

    const first = submit()
    const duringValidation = submit()
    assert.equal(view.loading, true)
    assert.equal(validate.mock.callCount(), 1)
    assert.equal(adapter.mock.callCount(), 0)
    validation.resolve(true)
    await flush()
    assert.equal(adapter.mock.callCount(), 1)
    const duringRequest = submit()
    await flush()
    assert.equal(view.loading, true)
    assert.equal(validate.mock.callCount(), 1)
    assert.equal(adapter.mock.callCount(), 1)
    assert.equal(adapter.mock.calls[0].arguments[0].url, `/api/user/${name.toLowerCase()}`)
    assert.equal(replace.mock.callCount(), 0)

    response.resolve({ data: { data: { ...admin, token: 'new' } } })
    await Promise.all([first, duringValidation, duringRequest])
    assert.equal(view.loading, false)
    assert.deepEqual(replace.mock.calls.map(call => call.arguments), [[destination]])
  })

  test(`${name} allows resubmission after invalid input and a failed request`, async t => {
    storage.clear()
    const replace = t.mock.method(router, 'replace', async () => {})
    const adapter = t.mock.fn(async () => ({ data: { data: { ...admin, token: 'new' } } }))
    adapter.mock.mockImplementationOnce(async () => { throw new Error('offline') })
    request.defaults.adapter = adapter
    const view = await mount(t, `views/${name}View.vue`)
    const submit = view[`handle${name}`]
    view.formRef = { validate: async () => { throw new Error('invalid') } }
    await submit()
    assert.equal(view.loading, false)
    assert.equal(adapter.mock.callCount(), 0)

    view.formRef = { validate: async () => true }
    await submit()
    assert.equal(view.loading, false)
    assert.equal(adapter.mock.callCount(), 1)
    assert.equal(replace.mock.callCount(), 0)
    await submit()
    assert.equal(adapter.mock.callCount(), 2)
    assert.equal(replace.mock.callCount(), 1)
  })
}

const productUrl = '/api/product/list'
const dealsUrl = '/api/seckill/list/active'
for (const failedUrl of [productUrl, dealsUrl]) {
  test(`home previews load independently and retry only ${failedUrl}`, async t => {
    const pending = Promise.withResolvers()
    const retry = Promise.withResolvers()
    const requests = { [productUrl]: [], [dealsUrl]: [] }
    const product = { product_id: 42 }
    const deal = { seckill_id: 7 }
    const page = item => ({ data: { data: { list: [item], total: 10 } } })
    request.defaults.adapter = async ({ url, params }) => {
      requests[url].push(params)
      if (url !== failedUrl) return page(url === productUrl ? product : deal)
      return requests[url].length === 1 ? pending.promise : retry.promise
    }
    const home = await mount(t, 'views/HomeView.vue')
    const deals = await mount(t, 'components/seckill/ActiveDeals.vue', { preview: true })
    await flush()
    const productParams = { page: 1, size: 4 }
    const dealsParams = { page: 1, size: 3 }
    assert.deepEqual(requests[productUrl], [productParams])
    assert.deepEqual(requests[dealsUrl], [dealsParams])
    const productFailed = failedUrl === productUrl
    const [slow, ready] = productFailed ? [home, deals] : [deals, home]
    assert.equal(slow.loading, true)
    assert.equal(ready.loading, false)
    assert.deepEqual(productFailed ? deals.list : home.products, [productFailed ? deal : product])

    pending.reject(new Error('offline'))
    await flush()
    assert.equal(slow.loading, false)
    assert.ok(slow.error)
    assert.equal(ready.error, '')
    const reload = productFailed ? home.loadProducts() : deals.loadData()
    assert.equal(slow.loading, true)
    assert.equal(slow.error, '')
    assert.equal(ready.loading, false)
    retry.resolve(page(productFailed ? product : deal))
    await reload
    const retryParams = productFailed ? productParams : dealsParams
    assert.deepEqual(requests[failedUrl], [retryParams, retryParams])
    assert.equal(requests[productFailed ? dealsUrl : productUrl].length, 1)
    assert.equal(slow.loading, false)
    assert.equal(slow.error, '')
    assert.deepEqual(home.products, [product])
    assert.deepEqual(deals.list, [deal])
  })
}
