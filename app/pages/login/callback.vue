<script setup lang="ts">
import { useAuthApi } from '~/api/auth'
import { useUserApi } from '~/api/user'

/**
 * 第三方登录回调页
 *
 * 路由：/login/callback?type=github|gitee&code=xxx&state=xxx
 * 由 GitHub / Gitee 授权完成后重定向进入。
 *
 * 流程：拿 code 调后端换取本站 token -> 写入 cookie -> 拉取用户信息 -> 回跳。
 * state 由后端生成授权地址时随机下发（经授权页原样带回），这里只做
 * 非空校验；如需严格防 CSRF 可改为授权前写入 cookie、回调时比对。
 */
definePageMeta({
  layout: 'auth'
})

useSeoMeta({
  title: '第三方登录',
  description: '第三方登录'
})

const toast = useToast()
const authApi = useAuthApi()
const route = useRoute()
const { setTokenInfo, fetchUserInfo } = useUser()

const loading = ref(true)
const error = ref('')

// 登录后回跳：与登录页一致的站内相对路径校验
const redirectTo = computed(() => {
  const target = route.query.redirect
  if (typeof target !== 'string' || !target.startsWith('/') || target.startsWith('//') || target === '/login' || target.startsWith('/login/')) {
    return '/personal'
  }
  return target
})

function fail(message: string, isBind = false) {
  loading.value = false
  error.value = message
  toast.add({
    title: isBind ? '绑定失败' : '登录失败',
    description: message,
    color: 'error'
  })
  setTimeout(() => {
    navigateTo(isBind ? '/personal/settings' : '/login')
  }, 1500)
}

async function handleCallback() {
  const type = String(route.query.type || '')
  const code = String(route.query.code || '')
  const state = String(route.query.state || '')

  if (!code) {
    // 用户在授权页点了取消，或授权方返回了错误
    fail('未获取到授权码，请重新登录')
    return
  }
  if (!state) {
    fail('授权状态校验失败，请重新登录')
    return
  }

  // 回调页完整地址，需与发起授权时的 redirect_uri 一致
  const redirectUri = `${window.location.origin}${route.path}?type=${encodeURIComponent(type)}`

  // 判断是否为「个人中心-绑定第三方账号」流程
  const bindAction = import.meta.client ? sessionStorage.getItem('oauth_bind_action') : null
  const { getToken } = useUser()
  if (bindAction && getToken()) {
    sessionStorage.removeItem('oauth_bind_action')
    try {
      const userApi = useUserApi()
      const res = await userApi.bindThird({
        type,
        code,
        redirect_uri: redirectUri
      })
      if (res?.code === 200) {
        toast.add({
          title: '绑定成功',
          description: `已成功关联 ${type === 'gitee' ? 'Gitee' : 'GitHub'} 账号`,
          color: 'success'
        })
        await navigateTo('/personal/settings')
        return
      }
      fail(res?.message || '绑定失败，请稍后重试', true)
      return
    } catch (err: unknown) {
      fail(err instanceof Error ? err.message : '绑定失败，请稍后重试', true)
      return
    }
  }

  try {
    let res
    if (type === 'github') {
      res = await authApi.githubLogin(code, redirectUri)
    } else if (type === 'gitee') {
      res = await authApi.giteeLogin(code, redirectUri)
    } else {
      fail('不支持的登录方式')
      return
    }

    if (res?.code === 200 && res.data) {
      setTokenInfo(res.data)
      const info = await fetchUserInfo()
      if (!info) {
        fail('获取用户信息失败，请重新登录')
        return
      }

      toast.add({
        title: '登录成功',
        description: '欢迎回来！',
        color: 'success'
      })
      await navigateTo(redirectTo.value)
    } else {
      fail(res?.message || '登录失败，请稍后重试')
    }
  } catch (err: unknown) {
    fail(err instanceof Error ? err.message : '网络错误，请稍后重试')
  }
}

onMounted(() => {
  handleCallback()
})
</script>

<template>
  <div class="text-center py-12">
    <template v-if="loading && !error">
      <UIcon
        name="i-lucide-loader-2"
        class="w-10 h-10 mx-auto text-primary animate-spin"
      />
      <p class="mt-4 text-sm text-muted">
        正在登录，请稍候...
      </p>
    </template>
    <template v-else>
      <UIcon
        name="i-lucide-circle-alert"
        class="w-10 h-10 mx-auto text-error"
      />
      <p class="mt-4 text-sm text-muted">
        {{ error }}
      </p>
      <UButton
        to="/login"
        variant="soft"
        class="mt-6"
      >
        返回登录
      </UButton>
    </template>
  </div>
</template>
