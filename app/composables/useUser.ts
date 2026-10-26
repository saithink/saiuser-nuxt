import type { UserInfo } from '~/types/user'
import type { TokenInfo } from '~/types/auth'
import { TOKEN_KEY, REFRESH_TOKEN_KEY, memoryAccessToken, getClientCookie, setClientCookie, removeClientCookie } from '~/utils/auth'

/**
 * User State Interface
 */
interface UserState {
  isLoggedIn: boolean
  user: UserInfo | null
  loading: boolean
}

/**
 * User Management Composable
 *
 * Provides user authentication state and methods for managing user session.
 * Uses Nuxt's `useState` for SSR-safe state management.
 *
 * @example
 * ```ts
 * const { user, isLoggedIn, login, logout } = useUser()
 *
 * // Check if user is logged in
 * if (isLoggedIn.value) {
 *   console.log('User:', user.value)
 * }
 *
 * // Fetch user info
 * await fetchUserInfo()
 *
 * // Logout
 * logout()
 * ```
 */
export function useUser() {
  const api = useApi()
  const accessToken = useCookie(TOKEN_KEY)
  const refreshToken = useCookie(REFRESH_TOKEN_KEY)

  // SSR-safe state using Nuxt's useState
  const userState = useState<UserState>('user-state', () => ({
    isLoggedIn: false,
    user: null,
    loading: false
  }))

  /**
   * Save token information from login response
   *
   * @param tokenInfo - Token information from login API
   */
  function setTokenInfo(tokenInfo: TokenInfo) {
    memoryAccessToken.value = tokenInfo.access_token
    accessToken.value = tokenInfo.access_token
    refreshToken.value = tokenInfo.refresh_token
    if (import.meta.client) {
      setClientCookie(TOKEN_KEY, tokenInfo.access_token)
      setClientCookie(REFRESH_TOKEN_KEY, tokenInfo.refresh_token)
    }
  }

  /**
   * Set access token
   *
   * @param value - Access token value
   */
  function setToken(value: string) {
    memoryAccessToken.value = value
    accessToken.value = value
    if (import.meta.client) {
      setClientCookie(TOKEN_KEY, value)
    }
  }

  /**
   * Get current access token
   *
   * @returns Access token or null
   */
  function getToken(): string | null {
    if (memoryAccessToken.value) {
      return memoryAccessToken.value
    }
    if (accessToken.value) {
      memoryAccessToken.value = accessToken.value
      return accessToken.value
    }
    if (import.meta.client) {
      const fromDoc = getClientCookie(TOKEN_KEY)
      if (fromDoc) {
        memoryAccessToken.value = fromDoc
        return fromDoc
      }
    }
    return null
  }

  /**
   * Get current refresh token
   *
   * @returns Refresh token or null
   */
  function getRefreshToken() {
    return refreshToken.value
  }

  /**
   * Clear all tokens (logout cleanup)
   */
  function clearToken() {
    memoryAccessToken.value = null
    accessToken.value = null
    refreshToken.value = null
    if (import.meta.client) {
      removeClientCookie(TOKEN_KEY)
      removeClientCookie(REFRESH_TOKEN_KEY)
    }
  }

  /**
   * 清空登录态（本地状态 + token）
   *
   * token 失效时必须一并清除：否则 `isLoggedIn` 会因为「cookie 里还留着 token」
   * 而一直返回 true，界面始终显示为已登录。
   */
  function resetAuthState() {
    userState.value.isLoggedIn = false
    userState.value.user = null
    clearToken()
  }

  /**
   * Fetch user information from API
   *
   * 本函数只负责同步登录态，不负责跳转。
   * 路由级跳转统一交给 `app/middleware/auth.ts` 处理，
   * 避免 composable 在任意调用点产生意料之外的跳转副作用。
   *
   * @returns User information or null if not authenticated or token rejected
   */
  async function fetchUserInfo() {
    const token = getToken()
    if (!token) {
      userState.value.isLoggedIn = false
      userState.value.user = null
      return null
    }

    userState.value.loading = true
    try {
      const res = await api.get<UserInfo>('/user/user/userInfo')
      if (res.code === 200 && res.data) {
        userState.value.isLoggedIn = true
        userState.value.user = res.data
        return res.data
      }
      // 业务码非 200：token 已失效
      resetAuthState()
      return null
    } catch (error) {
      console.error('Failed to fetch user info:', error)
      resetAuthState()
      return null
    } finally {
      userState.value.loading = false
    }
  }

  /**
   * Set user as logged in after successful authentication
   *
   * @param user - User information
   * @param tokenValue - Optional access token (if not using setTokenInfo separately)
   */
  function login(user: UserInfo, tokenValue?: string) {
    if (tokenValue) {
      setToken(tokenValue)
    }
    userState.value.isLoggedIn = true
    userState.value.user = user
  }

  /**
   * Logout current user
   *
   * Clears user state, removes tokens, and redirects to login page.
   */
  async function logout() {
    resetAuthState()
    await navigateTo('/login')
  }

  /**
   * Clear user cache and refetch user info
   *
   * Calls the API to clear server-side cache, then refreshes user information.
   *
   * @returns Promise that resolves when cache is cleared and user info is refreshed
   */
  async function clearCache() {
    await api.post('/user/user/clearCache')
    await fetchUserInfo()
  }

  // Computed properties with readonly protection

  // 只反映「服务端确认过」的登录态。
  // 此前写成 `userState.isLoggedIn || !!accessToken.value`，token 过期后
  // 界面仍会一直显示已登录，必须等用户手动刷新才恢复。
  const isLoggedIn = computed(() => userState.value.isLoggedIn)
  const user = computed(() => userState.value.user)
  const loading = computed(() => userState.value.loading)

  return {
    // Read-only state
    isLoggedIn: readonly(isLoggedIn),
    user: readonly(user),
    loading: readonly(loading),

    // Methods
    login,
    logout,
    clearCache,
    fetchUserInfo,
    setTokenInfo,
    setToken,
    getToken,
    getRefreshToken,
    clearToken
  }
}
