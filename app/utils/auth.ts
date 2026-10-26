/**
 * 认证相关共享常量与全局单例
 */

/**
 * Access Token Cookie Key
 */
export const TOKEN_KEY = 'sai_access_token'

/**
 * Refresh Token Cookie Key
 */
export const REFRESH_TOKEN_KEY = 'sai_refresh_token'

/**
 * 模块级内存 Access Token 单例，保证在整个客户端 SPA 中同步生效，
 * 避免 Nuxt useCookie 异步 watch 写入导致的微任务时差问题。
 */
export const memoryAccessToken = ref<string | null>(null)

export function getClientCookie(name: string): string | null {
  if (typeof document === 'undefined') return null
  const match = document.cookie.match(new RegExp('(?:^|;\\s*)' + name + '=([^;]*)'))
  return match && match[1] ? decodeURIComponent(match[1]) : null
}

export function setClientCookie(name: string, value: string, maxAge = 604800) {
  if (typeof document === 'undefined') return
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax`
}

export function removeClientCookie(name: string) {
  if (typeof document === 'undefined') return
  document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`
}
