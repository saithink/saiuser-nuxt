/**
 * 第三方快捷登录
 *
 * 登录页按钮 -> 后端换取授权地址 -> 跳转授权页 -> 回调页换 token。
 * 回调页为 /login/callback，见 app/pages/login/callback.vue。
 */
import { useAuthApi } from '~/api/auth'

export interface OAuthProvider {
  /** 平台标识，用于回调页区分来源 */
  type: string
  /** 显示名称 */
  label: string
  /** 图标（simple-icons 精简集合内） */
  icon: string
}

/**
 * 平台列表
 */
export const OAUTH_PROVIDERS: OAuthProvider[] = [{
  type: 'github',
  label: 'GitHub',
  icon: 'i-simple-icons-github'
}, {
  type: 'gitee',
  label: 'Gitee',
  icon: 'i-simple-icons-gitee'
}]

/**
 * 第三方快捷登录
 *
 * @param provider 平台配置
 */
export function useOAuth() {
  const toast = useToast()
  const pending = ref<string | null>(null)

  /**
   * 构造回调页完整地址，作为 OAuth redirect_uri。
   *
   * 后台参数配置中若填写了 redirect_uri，则以后台为准
   * （必须与 GitHub/Gitee 应用后台登记的地址完全一致，否则授权会被拒绝）。
   */
  function buildCallbackUrl(type: string): string {
    const origin = import.meta.client
      ? window.location.origin
      : String(useRuntimeConfig().public.siteUrl || '')

    if (!origin) {
      throw new Error('未配置站点地址，无法发起第三方登录')
    }
    return `${origin}/login/callback?type=${encodeURIComponent(type)}`
  }

  async function start(provider: OAuthProvider) {
    // 防止重复点击触发多次跳转
    if (pending.value) {
      return
    }

    pending.value = provider.type
    try {
      const authApi = useAuthApi()
      const res = provider.type === 'gitee'
        ? await authApi.giteeOauth(buildCallbackUrl(provider.type))
        : await authApi.githubOauth(buildCallbackUrl(provider.type))

      const authUrl = typeof res?.data === 'string'
        ? res.data
        : (typeof res?.data === 'object' && res?.data !== null && 'url' in res.data ? (res.data as { url: string }).url : '')

      if (res?.code === 200 && authUrl) {
        await navigateTo(authUrl, { external: true })
        return
      }
      throw new Error(res?.message || '获取授权地址失败')
    } catch (err: unknown) {
      pending.value = null
      toast.add({
        title: '发起第三方登录失败',
        description: err instanceof Error ? err.message : '请稍后重试',
        color: 'error'
      })
    }
  }

  return {
    providers: OAUTH_PROVIDERS,
    pending,
    start
  }
}
