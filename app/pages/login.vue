<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import { useAuthApi } from '~/api/auth'

definePageMeta({
  layout: 'auth'
})

useSeoMeta({
  title: '系统登录',
  description: '系统登录'
})

const toast = useToast()
const authApi = useAuthApi()
const { setTokenInfo, fetchUserInfo } = useUser()

// 图片验证码相关状态
const captchaImage = ref('')
const captchaId = ref('')
const captchaLoading = ref(false)
const captchaCode = ref('')

// 提交状态
const loading = ref(false)

// 获取图片验证码
async function refreshCaptcha() {
  captchaLoading.value = true
  try {
    const res = await authApi.captcha()
    if (res?.data) {
      captchaImage.value = res.data.image || ''
      captchaId.value = res.data.uuid || ''
    }
  } catch {
    toast.add({
      title: '获取验证码失败',
      description: '请稍后重试',
      color: 'error'
    })
  } finally {
    captchaLoading.value = false
  }
}

// 页面加载时获取验证码
onMounted(() => {
  refreshCaptcha()
})

const fields = [{
  name: 'username',
  type: 'text' as const,
  label: '用户名',
  placeholder: '请输入用户名',
  required: true
}, {
  name: 'password',
  label: '密码',
  type: 'password' as const,
  placeholder: '请输入密码',
  required: true
}]

const schema = z.object({
  username: z.string({ error: '请输入用户名' }).min(4, '请输入用户名'),
  password: z.string({ error: '请输入密码' }).min(6, '密码至少6位')
})

type Schema = z.output<typeof schema>

async function onSubmit(payload: FormSubmitEvent<Schema>) {
  // 验证图片验证码
  if (!captchaCode.value || captchaCode.value.length < 4) {
    toast.add({
      title: '请输入验证码',
      color: 'error'
    })
    return
  }

  loading.value = true
  try {
    const res = await authApi.login({
      username: payload.data.username,
      password: payload.data.password,
      code: captchaCode.value,
      uuid: captchaId.value
    })

    if (res?.code === 200 && res.data) {
      // 保存 Token 信息
      setTokenInfo(res.data)

      // 获取用户信息
      await fetchUserInfo()

      toast.add({
        title: '登录成功',
        description: '欢迎回来！',
        color: 'success'
      })

      navigateTo('/personal')
    } else {
      toast.add({
        title: '登录失败',
        description: res?.message || '请稍后重试',
        color: 'error'
      })
      refreshCaptcha()
    }
  } catch (err: unknown) {
    toast.add({
      title: '登录失败',
      description: err instanceof Error ? err.message : '网络错误，请稍后重试',
      color: 'error'
    })
    refreshCaptcha()
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <UAuthForm
    :fields="fields"
    :schema="schema"
    title="欢迎回来"
    icon="i-lucide-lock"
    :submit="{ label: '登录', loading }"
    @submit="onSubmit"
  >
    <template #description>
      没有账号？ <ULink
        to="/signup"
        class="text-primary font-medium"
      >注册</ULink>
    </template>

    <template #password-hint>
      <ULink
        to="/forgot-password"
        class="text-primary font-medium"
        tabindex="-1"
      >忘记密码？</ULink>
    </template>

    <!-- 验证码区域 -->
    <template #validation>
      <UFormField
        label="验证码"
        name="captcha"
        required
      >
        <div class="flex gap-3 items-center">
          <UInput
            v-model="captchaCode"
            placeholder="请输入验证码"
            icon="i-lucide-shield-check"
            class="flex-1"
          />
          <div
            class="h-10 min-w-[120px] cursor-pointer rounded-md overflow-hidden border border-gray-200 dark:border-gray-700 flex items-center justify-center bg-gray-50 dark:bg-gray-800"
            title="点击刷新验证码"
            @click="refreshCaptcha"
          >
            <template v-if="captchaLoading">
              <UIcon
                name="i-lucide-loader-2"
                class="animate-spin text-gray-400"
              />
            </template>
            <template v-else-if="captchaImage">
              <img
                :src="captchaImage"
                alt="验证码"
                class="h-full w-auto object-contain"
              >
            </template>
            <template v-else>
              <span class="text-xs text-gray-400">点击获取</span>
            </template>
          </div>
        </div>
      </UFormField>
    </template>
  </UAuthForm>
</template>
