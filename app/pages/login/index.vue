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
const route = useRoute()

// 登录模式选项卡
const tabItems = [
  { label: '密码登录', value: 'account', icon: 'i-lucide-lock' },
  { label: '手机登录', value: 'phone', icon: 'i-lucide-smartphone' }
]
const activeTab = ref<'account' | 'phone'>('account')

// 登录后回跳地址
const redirectTo = computed(() => {
  const target = route.query.redirect
  if (typeof target !== 'string' || !target.startsWith('/') || target.startsWith('//') || target === '/login' || target.startsWith('/login/')) {
    return '/personal'
  }
  return target
})

// 图片验证码由 composable 统一管理
const captcha = useCaptcha()

// GitHub / Gitee 快捷登录
const { providers: oauthProviders, pending: oauthPending, start: startOAuth } = useOAuth()

// 提交状态
const loading = ref(false)

// 手机登录表单与倒计时
const phoneForm = reactive({
  mobile: '',
  mobile_code: ''
})
const countdown = ref(0)
const sendingCode = ref(false)
let timer: ReturnType<typeof setInterval> | null = null

function startCountdown(seconds = 60) {
  countdown.value = seconds
  if (timer) clearInterval(timer)
  timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      if (timer) clearInterval(timer)
      timer = null
    }
  }, 1000)
}

onMounted(() => {
  captcha.refresh()
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})

// 账号密码表单配置
const accountFields = [{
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

const accountSchema = z.object({
  username: z.string({ error: '请输入用户名' }).min(4, '请输入用户名'),
  password: z.string({ error: '请输入密码' }).min(6, '密码至少6位')
})

type AccountSchema = z.output<typeof accountSchema>

// 密码登录提交
async function onAccountSubmit(payload: FormSubmitEvent<AccountSchema>) {
  if (!captcha.isFilled()) {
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
      code: captcha.code,
      uuid: captcha.uuid
    })

    if (res?.code === 200 && res.data) {
      setTokenInfo(res.data)
      const info = await fetchUserInfo()
      if (!info) {
        toast.add({
          title: '登录异常',
          description: '用户信息获取失败，请重试',
          color: 'error'
        })
        return
      }

      toast.add({
        title: '登录成功',
        description: '欢迎回来！',
        color: 'success'
      })

      await navigateTo(redirectTo.value)
    } else {
      toast.add({
        title: '登录失败',
        description: res?.message || '请稍后重试',
        color: 'error'
      })
      captcha.refresh()
    }
  } catch (err: unknown) {
    toast.add({
      title: '登录失败',
      description: err instanceof Error ? err.message : '网络错误，请稍后重试',
      color: 'error'
    })
    captcha.refresh()
  } finally {
    loading.value = false
  }
}

// 发送手机验证码
async function handleSendSms() {
  if (!/^1[3-9]\d{9}$/.test(phoneForm.mobile.trim())) {
    toast.add({
      title: '手机号格式错误',
      description: '请输入正确的11位大陆手机号码',
      color: 'error'
    })
    return
  }

  if (!captcha.isFilled()) {
    toast.add({
      title: '请输入图形验证码',
      description: '请先填写4位图形验证码以防刷',
      color: 'error'
    })
    return
  }

  sendingCode.value = true
  try {
    const res = await authApi.sendPhoneCode({
      mobile: phoneForm.mobile.trim(),
      code: captcha.code.trim(),
      uuid: captcha.uuid
    })

    if (res?.code === 200) {
      toast.add({
        title: '验证码发送成功',
        description: '请查看手机短信验证码',
        color: 'success'
      })
      startCountdown(60)
    } else {
      toast.add({
        title: '发送失败',
        description: res?.message || '请稍后重试',
        color: 'error'
      })
      captcha.refresh()
    }
  } catch (err: unknown) {
    toast.add({
      title: '发送失败',
      description: err instanceof Error ? err.message : '网络错误，请稍后重试',
      color: 'error'
    })
    captcha.refresh()
  } finally {
    sendingCode.value = false
  }
}

// 手机验证码登录/自动注册
async function onPhoneSubmit() {
  if (!/^1[3-9]\d{9}$/.test(phoneForm.mobile.trim())) {
    toast.add({
      title: '手机号格式错误',
      description: '请输入正确的11位大陆手机号码',
      color: 'error'
    })
    return
  }

  if (!phoneForm.mobile_code || phoneForm.mobile_code.trim().length !== 6) {
    toast.add({
      title: '请输入短信验证码',
      description: '验证码为6位数字',
      color: 'error'
    })
    return
  }

  loading.value = true
  try {
    const res = await authApi.phoneLogin({
      mobile: phoneForm.mobile.trim(),
      mobile_code: phoneForm.mobile_code.trim()
    })

    if (res?.code === 200 && res.data) {
      setTokenInfo(res.data)
      const info = await fetchUserInfo()
      if (!info) {
        toast.add({
          title: '登录异常',
          description: '用户信息获取失败，请重试',
          color: 'error'
        })
        return
      }

      toast.add({
        title: '登录成功',
        description: '欢迎回来！',
        color: 'success'
      })

      await navigateTo(redirectTo.value)
    } else {
      toast.add({
        title: '登录失败',
        description: res?.message || '请稍后重试',
        color: 'error'
      })
    }
  } catch (err: unknown) {
    toast.add({
      title: '登录失败',
      description: err instanceof Error ? err.message : '网络错误，请稍后重试',
      color: 'error'
    })
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="space-y-4">
    <!-- 头部欢迎区域 -->
    <div class="text-center space-y-1">
      <div class="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 text-primary mb-2">
        <UIcon
          name="i-lucide-lock"
          class="w-5 h-5"
        />
      </div>
      <h1 class="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
        欢迎回来
      </h1>
      <p class="text-sm text-gray-500 dark:text-gray-400">
        没有账号？
        <ULink
          to="/signup"
          class="text-primary font-medium hover:underline"
        >注册新账号</ULink>
      </p>
    </div>

    <!-- 登录模式切换 -->
    <UTabs
      v-model="activeTab"
      :items="tabItems"
      color="primary"
      class="w-full"
      :ui="{ list: 'grid grid-cols-2' }"
      @change="captcha.refresh"
    />

    <!-- 模式 1: 账号密码登录 -->
    <div v-show="activeTab === 'account'">
      <UAuthForm
        :fields="accountFields"
        :schema="accountSchema"
        :submit="{ label: '登录', loading }"
        @submit="onAccountSubmit"
      >
        <template #password-hint>
          <ULink
            to="/forgot-password"
            class="text-primary font-medium"
            tabindex="-1"
          >忘记密码？</ULink>
        </template>

        <!-- 图片验证码 -->
        <template #validation>
          <UFormField
            label="图形验证码"
            name="captcha"
            required
          >
            <div class="flex gap-3 items-center">
              <UInput
                v-model="captcha.code"
                placeholder="请输入验证码"
                icon="i-lucide-shield-check"
                class="flex-1"
                maxlength="4"
              />
              <div
                class="h-10 min-w-[120px] cursor-pointer rounded-md overflow-hidden border border-gray-200 dark:border-gray-700 flex items-center justify-center bg-gray-50 dark:bg-gray-800"
                title="点击刷新验证码"
                @click="captcha.refresh"
              >
                <template v-if="captcha.loading">
                  <UIcon
                    name="i-lucide-loader-2"
                    class="animate-spin text-gray-400"
                  />
                </template>
                <template v-else-if="captcha.image">
                  <img
                    :src="captcha.image"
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
    </div>

    <!-- 模式 2: 手机验证码快捷登录 -->
    <div v-show="activeTab === 'phone'">
      <form
        class="space-y-4"
        @submit.prevent="onPhoneSubmit"
      >
        <!-- 手机号码 -->
        <UFormField
          label="手机号码"
          required
        >
          <UInput
            v-model="phoneForm.mobile"
            type="tel"
            placeholder="请输入11位大陆手机号码"
            icon="i-lucide-smartphone"
            class="w-full"
            maxlength="11"
          />
        </UFormField>

        <!-- 前置图形验证码防刷 -->
        <UFormField
          label="图形验证码"
          required
        >
          <div class="flex gap-3 items-center">
            <UInput
              v-model="captcha.code"
              placeholder="请输入图形验证码"
              icon="i-lucide-shield-check"
              class="flex-1"
              maxlength="4"
            />
            <div
              class="h-10 min-w-[120px] cursor-pointer rounded-md overflow-hidden border border-gray-200 dark:border-gray-700 flex items-center justify-center bg-gray-50 dark:bg-gray-800"
              title="点击刷新验证码"
              @click="captcha.refresh"
            >
              <template v-if="captcha.loading">
                <UIcon
                  name="i-lucide-loader-2"
                  class="animate-spin text-gray-400"
                />
              </template>
              <template v-else-if="captcha.image">
                <img
                  :src="captcha.image"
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

        <!-- 短信验证码 -->
        <UFormField
          label="短信验证码"
          required
        >
          <div class="flex gap-3 items-center">
            <UInput
              v-model="phoneForm.mobile_code"
              type="text"
              placeholder="6位短信验证码"
              icon="i-lucide-message-square"
              class="flex-1"
              maxlength="6"
            />
            <UButton
              :disabled="countdown > 0 || sendingCode"
              :loading="sendingCode"
              variant="outline"
              color="neutral"
              class="min-w-[120px] justify-center"
              @click="handleSendSms"
            >
              {{ countdown > 0 ? `${countdown}s 后重发` : '获取验证码' }}
            </UButton>
          </div>
        </UFormField>

        <p class="text-xs text-gray-400">
          * 未注册的手机号验证通过后将自动创建账号并登录
        </p>

        <!-- 提交按钮 -->
        <UButton
          type="submit"
          label="登录 / 注册"
          block
          :loading="loading"
        />
      </form>
    </div>

    <!-- 第三方快捷登录 -->
    <div class="pt-2">
      <USeparator
        label="快捷登录"
        class="my-4"
      />

      <div class="flex gap-3">
        <UButton
          v-for="provider in oauthProviders"
          :key="provider.type"
          :icon="provider.icon"
          :label="provider.label"
          :loading="oauthPending === provider.type"
          :disabled="!!oauthPending"
          color="neutral"
          variant="outline"
          class="flex-1 justify-center"
          @click="startOAuth(provider)"
        />
      </div>
    </div>
  </div>
</template>
