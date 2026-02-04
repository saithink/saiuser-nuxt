import type { LoginLog, PointsLog, UserInfo } from '~/types/user'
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

  return {
    userInfo,
    clearCache,
    uploadImage,
    updateProfile,
    updatePassword,
    getLoginLogs,
    getPointsLogs,
    getIntegral
  }
}
