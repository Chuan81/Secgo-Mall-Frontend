import request from './index'

export const userAPI = {
  /** 用户注册 */
  register(data) {
    return request.post('/api/user/register', data)
  },

  /** 用户登录 */
  login(data) {
    return request.post('/api/user/login', data)
  },

  /** 获取当前用户信息 */
  getInfo() {
    return request.get('/api/user/info')
  },

  /** 修改密码 */
  updatePassword(data) {
    return request.put('/api/user/password', data)
  },
}
