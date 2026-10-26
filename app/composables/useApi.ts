import type { ApiResponse } from '~/types'
import { TOKEN_KEY, memoryAccessToken, getClientCookie } from '~/utils/auth'

/**
 * API Request Options
 *
 * 直接复用 `$fetch` 的选项类型，这样 `query`、`params` 等字段名写错时
 * 能在编译期报错（此前用 `Record<string, unknown>` 会让任何拼写都通过检查）。
 * `headers` 收窄为本项目使用的 `Record<string, string>`，便于与鉴权头合并。
 */
type RequestOptions = Omit<NonNullable<Parameters<typeof $fetch>[1]>, 'headers'> & {
  headers?: Record<string, string>
}

/**
 * API Client Composable
 *
 * Provides a unified HTTP client for making API requests with automatic token injection.
 * All requests are made with `$fetch` and include Authorization headers if a token is present.
 *
 * @param baseUrl - Optional base URL override (defaults to '/app/saiuser/api')
 *
 * @example
 * ```ts
 * // Default usage
 * const api = useApi()
 * const data = await api.get<User>('/user/info')
 *
 * // Custom base URL
 * const cmsApi = useApi('/app/cms/api')
 * const articles = await cmsApi.get<Article[]>('/articles')
 * ```
 */
export function useApi(baseUrl?: string) {
  const config = useRuntimeConfig()

  const suffix = baseUrl || '/app/saiuser/api'
  const publicBase = String(config.public.apiBase ?? '')

  // 浏览器侧用 public.apiBase：dev 下是 /dev-api，由 nitro.devProxy 转发到后端。
  //
  // SSR 侧不能用它：nitro.devProxy 挂在 dev server 的 HTTP 代理层，只拦「从浏览器
  // 进来的真实 HTTP 请求」；而 SSR 里的 $fetch 走 Nitro 内部 localFetch 直接进 h3 app，
  // 不经过那层代理。相对路径 /dev-api/... 会被 Vue 路由当成页面请求去匹配，
  // 最终以 404「Page not found: /dev-api/...」收场，页面拿不到任何数据。
  // 所以 SSR 一律改用真实后端地址 runtimeConfig.apiTarget（服务端专用，不下发客户端）。
  // 若 public.apiBase 本身已是绝对地址（生产环境常见写法），则两侧共用它。
  const apiBase = (import.meta.server && publicBase.startsWith('/'))
    ? String(config.apiTarget) + suffix
    : publicBase + suffix

  const accessToken = useCookie(TOKEN_KEY)

  /**
   * Get authentication headers
   *
   * @returns Headers object with Authorization if token exists
   */
  function getAuthHeaders(): Record<string, string> {
    const token = memoryAccessToken.value || accessToken.value || (import.meta.client ? getClientCookie(TOKEN_KEY) : null)
    if (token) {
      return {
        Authorization: `Bearer ${token}`
      }
    }
    return {}
  }

  /**
   * Make a GET request
   *
   * @template T - Expected response data type
   * @param url - Request URL (without base path)
   * @param options - Additional fetch options
   * @returns Promise with API response
   *
   * @example
   * ```ts
   * const api = useApi()
   * const response = await api.get<UserInfo>('/user/info')
   * if (response.code === 200) {
   *   console.log(response.data)
   * }
   * ```
   */
  async function get<T = unknown>(url: string, options: RequestOptions = {}) {
    return $fetch<ApiResponse<T>>(`${apiBase}${url}`, {
      // options 先展开：method / headers 必须在后面，
      // 否则调用方传入的 headers 会整体覆盖掉 getAuthHeaders()，导致 token 丢失
      ...options,
      method: 'GET',
      headers: {
        ...getAuthHeaders(),
        ...(options.headers || {})
      }
    })
  }

  /**
   * Make a POST request
   *
   * @template T - Expected response data type
   * @param url - Request URL (without base path)
   * @param body - Request body (JSON object or FormData)
   * @param options - Additional fetch options
   * @returns Promise with API response
   *
   * @example
   * ```ts
   * const api = useApi()
   * const response = await api.post<TokenInfo>('/login', {
   *   username: 'user',
   *   password: 'pass'
   * })
   * ```
   */
  async function post<T = unknown>(url: string, body: Record<string, unknown> | FormData = {}, options: RequestOptions = {}) {
    return $fetch<ApiResponse<T>>(`${apiBase}${url}`, {
      ...options,
      method: 'POST',
      body,
      headers: {
        ...getAuthHeaders(),
        ...(options.headers || {})
      }
    })
  }

  /**
   * Make a PUT request
   *
   * @template T - Expected response data type
   * @param url - Request URL (without base path)
   * @param body - Request body (JSON object)
   * @param options - Additional fetch options
   * @returns Promise with API response
   *
   * @example
   * ```ts
   * const api = useApi()
   * await api.put('/user/profile', {
   *   nickname: 'New Name'
   * })
   * ```
   */
  async function put<T = unknown>(url: string, body: Record<string, unknown> = {}, options: RequestOptions = {}) {
    return $fetch<ApiResponse<T>>(`${apiBase}${url}`, {
      ...options,
      method: 'PUT',
      body,
      headers: {
        ...getAuthHeaders(),
        ...(options.headers || {})
      }
    })
  }

  /**
   * Make a DELETE request
   *
   * @template T - Expected response data type
   * @param url - Request URL (without base path)
   * @param options - Additional fetch options
   * @returns Promise with API response
   *
   * @example
   * ```ts
   * const api = useApi()
   * await api.del('/user/avatar')
   * ```
   */
  async function del<T = unknown>(url: string, options: RequestOptions = {}) {
    return $fetch<ApiResponse<T>>(`${apiBase}${url}`, {
      ...options,
      method: 'DELETE',
      headers: {
        ...getAuthHeaders(),
        ...(options.headers || {})
      }
    })
  }

  /**
   * Download a file via POST request
   *
   * Triggers a browser download by creating a temporary link element.
   * Automatically extracts filename from Content-Disposition header.
   *
   * @param url - Request URL (without base path)
   * @param body - Request body (JSON object)
   * @param filename - Optional default filename (default: 'download.zip')
   *
   * @example
   * ```ts
   * const api = useApi()
   * await api.download('/export', { format: 'xlsx' }, 'export.xlsx')
   * ```
   */
  async function download(url: string, body: Record<string, unknown> = {}, filename?: string) {
    const response = await fetch(`${apiBase}${url}`, {
      method: 'POST',
      headers: {
        ...getAuthHeaders(),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    })

    if (!response.ok) {
      throw new Error('Download failed')
    }

    // Extract filename from Content-Disposition header
    const contentDisposition = response.headers.get('Content-Disposition')
    let downloadFilename = filename || 'download.zip'
    if (contentDisposition) {
      const filenameMatch = contentDisposition.match(/filename\*?=['"]?(?:UTF-\d['"]*)?([^;\r\n"']*)['"]?/i)
      if (filenameMatch && filenameMatch[1]) {
        downloadFilename = decodeURIComponent(filenameMatch[1])
      }
    }

    // Create blob and trigger download
    const blob = await response.blob()
    const blobUrl = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = blobUrl
    link.download = downloadFilename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(blobUrl)
  }

  return {
    get,
    post,
    put,
    del,
    download
  }
}
