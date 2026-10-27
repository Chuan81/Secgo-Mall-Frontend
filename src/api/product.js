import request from './index'

export const productAPI = {
  /** 获取商品列表 */
  getList(params) {
    return request.get('/api/product/list', { params })
  },

  /** 获取商品详情 */
  getDetail(id) {
    return request.get(`/api/product/info/${id}`)
  },

  /** 创建商品（admin） */
  create(data) {
    return request.post('/api/product/create', data)
  },

  /** 修改商品（admin） */
  update(data) {
    return request.put('/api/product/update', data)
  },

  /** 删除商品（admin） */
  remove(data) {
    return request.delete('/api/product/delete', { data })
  },
}
