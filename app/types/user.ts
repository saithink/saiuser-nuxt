// 充值信息
export interface RechargeResponse {
  pay_method: string
  pay_type: string
  order_no: string
  pay_url: string
  order_price: number
  pay_url_expire: string
}
// 用户信息接口
export interface UserInfo {
  id: number
  username: string
  nickname?: string
  mobile?: string
  email?: string
  avatar?: string
  points_balance?: number
  [key: string]: unknown
}

// 登录日志类型
export interface LoginLog {
  id: number
  login_ip: string
  user_agent: string
  create_time: string
  login_result: number
  message?: string
  [key: string]: unknown
}

// 积分日志类型
export interface PointsLog {
  id: number
  operate_type: number
  operate_desc: string
  points_change: number
  points_after: number
  create_time: string
}

// 开发者申请信息
export interface DeveloperApplication {
  id?: number
  real_name: string // 真实姓名
  id_card?: string // 身份证号
  company_name?: string // 公司名称
  company_license?: string // 营业执照号
  contact_phone: string // 联系电话
  contact_email: string // 联系邮箱
  introduction: string // 个人/公司简介
  portfolio_url?: string // 作品集链接
  github_url?: string // GitHub 链接
  developer_type: 1 | 2 // 1: 个人开发者, 2: 企业开发者
  status?: number // 0: 待审核, 1: 已通过, 2: 已拒绝
  reject_reason?: string // 拒绝原因
  create_time?: string
  update_time?: string
}

// 账户绑定信息
export interface AccountBindInfo {
  email: {
    is_bind: boolean
    email: string
  }
  mobile: {
    is_bind: boolean
    mobile: string
  }
  has_password: boolean
  github: {
    is_bind: boolean
    bind_time: string | null
    openid: string
  }
  gitee: {
    is_bind: boolean
    bind_time: string | null
    openid: string
  }
}
