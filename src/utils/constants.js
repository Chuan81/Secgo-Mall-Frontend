// 订单状态枚举
export const ORDER_STATUS = {
  PENDING: 'pending',       // 待支付
  PAID: 'paid',             // 已支付
  CANCELLED: 'cancelled',   // 已取消
  REFUNDING: 'refunding',   // 退款中
  REFUNDED: 'refunded',     // 已退款
}

export const ORDER_STATUS_MAP = {
  [ORDER_STATUS.PENDING]: { label: '待支付', type: 'warning' },
  [ORDER_STATUS.PAID]: { label: '已支付', type: 'success' },
  [ORDER_STATUS.CANCELLED]: { label: '已取消', type: 'info' },
  [ORDER_STATUS.REFUNDING]: { label: '退款中', type: 'danger' },
  [ORDER_STATUS.REFUNDED]: { label: '已退款', type: '' },
}

// 秒杀状态枚举
export const SECKILL_STATUS = {
  UPCOMING: 'upcoming',     // 未开始
  ACTIVE: 'active',         // 进行中
  FINISHED: 'finished',     // 已结束
}

export const SECKILL_STATUS_MAP = {
  [SECKILL_STATUS.UPCOMING]: { label: '未开始', type: 'info' },
  [SECKILL_STATUS.ACTIVE]: { label: '进行中', type: 'danger' },
  [SECKILL_STATUS.FINISHED]: { label: '已结束', type: '' },
}

// 用户角色
export const ROLE = {
  USER: 'user',
  ADMIN: 'admin',
}
