import request from './index'

export const seckillAPI = {
  /** 获取当前可参与的秒杀活动列表 */
  getActiveList(params) {
    return request.get('/api/seckill/list/active', { params })
  },

  /** 获取全部秒杀活动列表（admin） */
  getAllList(params) {
    return request.get('/api/seckill/list/all', { params })
  },

  /** 获取秒杀活动详情（登录用户） */
  getDetail(id) {
    return request.get(`/api/seckill/info/${id}`)
  },

  /** 创建秒杀活动（admin） */
  create(data) {
    return request.post('/api/seckill/create', data)
  },

  /** 秒杀抢购 */
  purchase(data) {
    return request.post('/api/seckill/purchase', data)
  },
}
