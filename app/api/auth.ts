import type { Captcha, LoginParams, RegisterParams, ResetPasswordParams, SendPhoneCodeParams, PhoneLoginParams, TokenInfo } from '~/types/auth'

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
   * Send phone SMS verification code
   *
   * @param data - Phone number and graphical captcha
   * @returns API response
   */
  async function sendPhoneCode(data: SendPhoneCodeParams) {
    return api.post('/common/index/sendCode', data)
  }

  /**
   * Login or auto-register via mobile phone SMS code
   *
   * @param data - Phone number and mobile code
   * @returns Token information
   */
  async function phoneLogin(data: PhoneLoginParams) {
    return api.post<TokenInfo>('/common/index/phoneLogin', data)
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

  /**
   * Get GitHub OAuth authorize URL
   *
   * @param redirectUrl - Frontend callback page URL (absolute)
   * @returns OAuth authorize URL with state
   */
  async function githubOauth(redirectUrl: string) {
    return api.post<{ url: string } | string>('/common/index/githubOauth', { url: redirectUrl })
  }

  /**
   * Login via GitHub authorization code
   *
   * @param code - Authorization code from GitHub callback
   * @param redirectUri - Must match the redirect_uri used to fetch the token
   * @returns Token information
   */
  async function githubLogin(code: string, redirectUri: string) {
    return api.post<TokenInfo>('/common/index/githubLogin', { code, redirect_uri: redirectUri })
  }

  /**
   * Get Gitee OAuth authorize URL
   *
   * @param redirectUrl - Frontend callback page URL (absolute)
   * @returns OAuth authorize URL with state
   */
  async function giteeOauth(redirectUrl: string) {
    return api.post<{ url: string } | string>('/common/index/giteeOauth', { url: redirectUrl })
  }

  /**
   * Login via Gitee authorization code
   *
   * @param code - Authorization code from Gitee callback
   * @param redirectUri - Must match the redirect_uri used to fetch the token
   * @returns Token information
   */
  async function giteeLogin(code: string, redirectUri: string) {
    return api.post<TokenInfo>('/common/index/giteeLogin', { code, redirect_uri: redirectUri })
  }

  /**
   * 获取服务产品列表
   */
  async function getProducts() {
    return api.get<Array<{
      id: number
      name: string
      title?: string
      points: number
      original_price?: string
      features?: string
      is_highlight?: number
      badge?: string
      button_text?: string
      sort?: number
      status?: number
    }>>('/common/index/products')
  }

  return {
    protocol,
    siteInfo,
    dictInfo,
    captcha,
    sendEmail,
    sendForgotEmail,
    sendPhoneCode,
    phoneLogin,
    register,
    login,
    resetPassword,
    githubOauth,
    githubLogin,
    giteeOauth,
    giteeLogin,
    getProducts
  }
}
