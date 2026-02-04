import type { UserInfo } from '@/types/user'
import type { TokenInfo } from '@/types/auth'

/**
 * Token Cookie Keys
 */
const TOKEN_KEY = 'sai_access_token'
const REFRESH_TOKEN_KEY = 'sai_refresh_token'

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
    accessToken.value = tokenInfo.access_token
    refreshToken.value = tokenInfo.refresh_token
  }

  /**
   * Set access token
   *
   * @param value - Access token value
   */
  function setToken(value: string) {
    accessToken.value = value
  }

  /**
   * Get current access token
   *
   * @returns Access token or null
   */
  function getToken() {
    return accessToken.value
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
    accessToken.value = null
    refreshToken.value = null
  }

  /**
   * Fetch user information from API
   *
   * Automatically redirects to login page if token is invalid or API call fails.
   *
   * @returns User information or null if not authenticated
   */
  async function fetchUserInfo() {
    if (!accessToken.value) {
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
      } else {
        userState.value.isLoggedIn = false
        userState.value.user = null
        navigateTo('/login')
        return null
      }
    } catch (error) {
      console.error('Failed to fetch user info:', error)
      userState.value.isLoggedIn = false
      userState.value.user = null
      navigateTo('/login')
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
  function logout() {
    userState.value.isLoggedIn = false
    userState.value.user = null
    clearToken()
    navigateTo('/login')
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
  const isLoggedIn = computed(() => userState.value.isLoggedIn || !!accessToken.value)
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
