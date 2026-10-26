// 认证相关类型

// 注册参数类型
export interface RegisterParams {
  username?: string
  password?: string
  email?: string
  mobile?: string
  code?: string
  uuid?: string
  [key: string]: unknown
}

// 登录参数类型
export interface LoginParams {
  username: string
  password: string
  code?: string
  uuid?: string
  [key: string]: unknown
}

// 手机验证码发送参数
export interface SendPhoneCodeParams {
  mobile: string
  code: string
  uuid: string
  [key: string]: unknown
}

// 手机验证码登录参数
export interface PhoneLoginParams {
  mobile: string
  mobile_code: string
  code?: string
  uuid?: string
  [key: string]: unknown
}

// 重置密码参数类型
export interface ResetPasswordParams {
  email: string
  email_code: string
  password: string
  password_confirm?: string
  [key: string]: unknown
}

// Token 响应接口
export interface TokenInfo {
  token_type: string
  expires_in: number
  access_token: string
  refresh_token: string
}

// 验证码
export interface Captcha {
  result: number
  image: string
  uuid: string
}
