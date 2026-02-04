import type { Captcha, LoginParams, RegisterParams, ResetPasswordParams, TokenInfo } from '~/types/auth'

/**
 * Authentication API Module
 *
 * Provides authentication-related API endpoints including login, register,
 * password reset, and common site information.
 *
 * @example
 * ```ts
 * const authApi = useAuthApi()
 * const captchaData = await authApi.captcha()
 * const loginResponse = await authApi.login({ username: 'user', password: 'pass' })
 * ```
 */
export function useAuthApi() {
  const api = useApi()

  /**
   * Get protocol information
   *
   * @returns Protocol information record
   */
  async function protocol() {
    return api.get<Record<string, unknown>>('/common/index/protocol')
  }

  /**
   * Get site information
   *
   * @returns Site configuration and metadata
   */
  async function siteInfo() {
    return api.get<Record<string, unknown>>('/common/index/siteInfo')
  }

  /**
   * Get dictionary information by code
   *
   * @param code - Dictionary code to retrieve
   * @returns Dictionary data
   */
  async function dictInfo(code: string) {
    return api.get<Record<string, unknown>>('/common/index/dictInfo', { params: { code } })
  }

  /**
   * Get CAPTCHA image
   *
   * @returns Captcha data with image and validation key
   */
  async function captcha() {
    return api.get<Captcha>('/common/index/captcha')
  }

  /**
   * Send registration verification email
   *
   * @param data - Registration parameters including email
   * @returns API response
   */
  async function sendEmail(data: RegisterParams) {
    return api.post('/common/index/sendEmail', data)
  }

  /**
   * Send forgot password verification email
   *
   * @param data - User email information
   * @returns API response
   */
  async function sendForgotEmail(data: RegisterParams) {
    return api.post('/common/index/sendForgotEmail', data)
  }

  /**
   * Register a new user account
   *
   * @param data - Registration parameters (username, password, email, etc.)
   * @returns API response
   */
  async function register(data: RegisterParams) {
    return api.post('/common/index/accountRegister', data)
  }

  /**
   * User login
   *
   * @param data - Login credentials (username/email and password)
   * @returns Token information with access_token and refresh_token
   *
   * @example
   * ```ts
   * const authApi = useAuthApi()
   * const response = await authApi.login({
   *   username: 'user@example.com',
   *   password: 'password123'
   * })
   * if (response.code === 200) {
   *   const { access_token } = response.data
   * }
   * ```
   */
  async function login(data: LoginParams) {
    return api.post<TokenInfo>('/common/index/accountLogin', data)
  }

  /**
   * Reset password via email verification
   *
   * @param data - Reset password parameters including email and new password
   * @returns API response
   */
  async function resetPassword(data: ResetPasswordParams) {
    return api.post('/common/index/emailReset', data)
  }

  return {
    protocol,
    siteInfo,
    dictInfo,
    captcha,
    sendEmail,
    sendForgotEmail,
    register,
    login,
    resetPassword
  }
}
