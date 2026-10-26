import type { LoginLog, PointsLog, UserInfo, AccountBindInfo } from '~/types/user'
import type { ApiPage, PageParams } from '~/types'

/**
 * User API Module
 *
 * Provides user management endpoints including profile, points, login logs,
 * recharge, and developer application.
 */
export function useUserApi() {
  const api = useApi()

  /**
   * 获取用户信息
   */
  async function userInfo() {
    return api.get<UserInfo>('/user/user/userInfo')
  }

  /**
   * 清除缓存
   */
  async function clearCache() {
    return api.post('/user/user/clearCache')
  }

  /**
   * 上传图片
   */
  async function uploadImage(file: File) {
    const formData = new FormData()
    formData.append('file', file)
    return api.post<{ url: string }>('/user/user/uploadImage', formData)
  }

  /**
   * 更新用户资料
   */
  async function updateProfile(data: Partial<UserInfo>) {
    return api.post<UserInfo>('/user/user/updateProfile', data)
  }

  /**
   * 修改密码
   */
  async function updatePassword(data: Record<string, unknown>) {
    return api.post('/user/user/updatePassword', data)
  }

  /**
   * 获取登录日志
   */
  async function getLoginLogs(params: { page: number, limit: number } = { page: 1, limit: 10 }) {
    return api.get<ApiPage<LoginLog>>('/user/user/logsDetail', { params })
  }

  /**
   * 获取积分日志
   */
  async function getPointsLogs(params: PageParams = { page: 1, limit: 10 }) {
    return api.get<ApiPage<PointsLog>>('/user/user/pointsDetail', { params })
  }

  /**
   * 获取当前积分
   */
  async function getIntegral() {
    return api.get<number | string>('/user/user/getIntegral')
  }

  /**
   * 获取账号绑定状态
   */
  async function getBindInfo() {
    return api.get<AccountBindInfo>('/user/user/bindInfo')
  }

  /**
   * 绑定第三方账号
   */
  async function bindThird(data: { type: string, code: string, redirect_uri?: string }) {
    return api.post<{ type: string, openid: string, nickname?: string }>('/user/user/bindThird', data)
  }

  /**
   * 解绑第三方账号
   */
  async function unbindThird(type: string) {
    return api.post('/user/user/unbindThird', { type })
  }

  /**
   * 绑定安全邮箱
   */
  async function bindEmail(data: { email: string, code: string }) {
    return api.post('/user/user/bindEmail', data)
  }

  /**
   * 绑定安全手机
   */
  async function bindMobile(data: { mobile: string, code: string }) {
    return api.post('/user/user/bindMobile', data)
  }

  /**
   * 积分兑换服务产品
   */
  async function exchangeProduct(productId: number) {
    return api.post<{
      order_id: number
      order_no: string
      product_name: string
      points_spent: number
      points_balance: number
    }>('/user/user/exchangeProduct', { product_id: productId })
  }

  return {
    userInfo,
    clearCache,
    uploadImage,
    updateProfile,
    updatePassword,
    getLoginLogs,
    getPointsLogs,
    getIntegral,
    getBindInfo,
    bindThird,
    unbindThird,
    bindEmail,
    bindMobile,
    exchangeProduct
  }
}
