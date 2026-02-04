import type { ApiResponse } from '~/types'

/**
 * Token Cookie Key
 */
const TOKEN_KEY = 'sai_access_token'

/**
 * API Request Options
 */
interface RequestOptions extends Record<string, unknown> {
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
  // Get API base path from runtime config
  const config = useRuntimeConfig()
  const apiBase = config.public.apiBase + (baseUrl || '/app/saiuser/api')
  const accessToken = useCookie(TOKEN_KEY)

  /**
   * Get authentication headers
   *
   * @returns Headers object with Authorization if token exists
   */
  function getAuthHeaders(): Record<string, string> {
    if (accessToken.value) {
      return {
        Authorization: `Bearer ${accessToken.value}`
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
      method: 'GET',
      headers: {
        ...getAuthHeaders(),
        ...(options.headers || {})
      },
      ...options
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
      method: 'POST',
      body,
      headers: {
        ...getAuthHeaders(),
        ...(options.headers || {})
      },
      ...options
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
      method: 'PUT',
      body,
      headers: {
        ...getAuthHeaders(),
        ...(options.headers || {})
      },
      ...options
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
      method: 'DELETE',
      headers: {
        ...getAuthHeaders(),
        ...(options.headers || {})
      },
      ...options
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
