<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import { useAuthApi } from '~/api/auth'

definePageMeta({
  layout: 'auth'
})

useSeoMeta({
  title: '注册',
  description: '创建一个账户开始使用'
})

const toast = useToast()
const authApi = useAuthApi()
const route = useRoute()
const { setTokenInfo, fetchUserInfo } = useUser()

// 注册模式选项卡
const tabItems = [
  { label: '邮箱注册', value: 'email', icon: 'i-lucide-mail' },
  { label: '短信注册', value: 'phone', icon: 'i-lucide-smartphone' }
]
const activeTab = ref<'email' | 'phone'>('email')

// 注册/登录后回跳地址
const redirectTo = computed(() => {
  const target = route.query.redirect
  if (typeof target !== 'string' || !target.startsWith('/') || target.startsWith('//') || target === '/login' || target.startsWith('/login/') || target === '/signup') {
    return '/personal'
  }
  return target
})

// 图片验证码由 composable 统一管理
const captcha = useCaptcha()

// 倒计时管理器
const phoneCountdown = useCountdown(60)
const emailCountdown = useCountdown(60)

// GitHub / Gitee 快捷注册/登录
const { providers: oauthProviders, pending: oauthPending, start: startOAuth } = useOAuth()

// -------------------- 短信注册 --------------------
const phoneForm = reactive({
  mobile: '',
  mobile_code: ''
})
const sendingSms = ref(false)
const phoneLoading = ref(false)

// 发送短信验证码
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

  sendingSms.value = true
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
      phoneCountdown.start()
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
    sendingSms.value = false
  }
}

// 提交短信注册/登录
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

  phoneLoading.value = true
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
          title: '注册异常',
          description: '用户信息获取失败，请重试',
          color: 'error'
        })
        return
      }

      toast.add({
        title: '注册成功',
        description: '欢迎加入！',
        color: 'success'
      })

      await navigateTo(redirectTo.value)
    } else {
      toast.add({
        title: '注册失败',
        description: res?.message || '请稍后重试',
        color: 'error'
      })
    }
  } catch (err: unknown) {
    toast.add({
      title: '注册失败',
      description: err instanceof Error ? err.message : '网络错误，请稍后重试',
      color: 'error'
    })
  } finally {
    phoneLoading.value = false
  }
}

// -------------------- 邮箱注册 --------------------
const emailValue = ref('')
const emailCode = ref('')
const sendingEmail = ref(false)
const emailLoading = ref(false)

// 发送邮件验证码
async function sendEmailCode() {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailValue.value || !emailRegex.test(emailValue.value)) {
    toast.add({
      title: '请输入正确的邮箱',
      color: 'error'
    })
    return
  }

  sendingEmail.value = true
  try {
    const res = await authApi.sendEmail({
      email: emailValue.value
    })

    if (res?.code === 200) {
      toast.add({
        title: '发送成功',
        description: '验证码已发送到您的邮箱',
        color: 'success'
      })
      emailCountdown.start()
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
      description: err instanceof Error ? err.message : '请稍后重试',
      color: 'error'
    })
    captcha.refresh()
  } finally {
    sendingEmail.value = false
  }
}

const emailFields = [{
  name: 'name',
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

const emailSchema = z.object({
  name: z.string({ error: '请输入用户名' }).min(4, '用户名至少4位'),
  password: z.string({ error: '请输入密码' }).min(8, '密码至少8位')
})

type EmailSchema = z.output<typeof emailSchema>

// 提交邮箱注册
async function onEmailSubmit(payload: FormSubmitEvent<EmailSchema>) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailValue.value || !emailRegex.test(emailValue.value)) {
    toast.add({
      title: '请输入正确的邮箱',
      color: 'error'
    })
    return
  }

  if (!captcha.isFilled()) {
    toast.add({
      title: '请输入图片验证码',
      color: 'error'
    })
    return
  }

  if (!emailCode.value || emailCode.value.length < 4) {
    toast.add({
      title: '请输入邮件验证码',
      color: 'error'
    })
    return
  }

  emailLoading.value = true
  try {
    const res = await authApi.register({
      username: payload.data.name,
      password: payload.data.password,
      email: emailValue.value,
      code: captcha.code,
      uuid: captcha.uuid,
      email_code: emailCode.value
    })

    if (res?.code === 200) {
      toast.add({
        title: '注册成功',
        description: '请登录您的账号',
        color: 'success'
      })
      await navigateTo('/login')
    } else {
      toast.add({
        title: '注册失败',
        description: res?.message || '请稍后重试',
        color: 'error'
      })
      captcha.refresh()
    }
  } catch (err: unknown) {
    toast.add({
      title: '注册失败',
      description: err instanceof Error ? err.message : '网络错误，请稍后重试',
      color: 'error'
    })
    captcha.refresh()
  } finally {
    emailLoading.value = false
  }
}

// 页面加载时刷新图形验证码
onMounted(() => {
  captcha.refresh()
})
</script>

<template>
  <div class="space-y-4">
    <!-- 头部欢迎区域 -->
    <div class="text-center space-y-1">
      <div class="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 text-primary mb-2">
        <UIcon
          name="i-lucide-user-plus"
          class="w-5 h-5"
        />
      </div>
      <h1 class="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
        创建新账号
      </h1>
      <p class="text-sm text-gray-500 dark:text-gray-400">
        已有账号？
        <ULink
          to="/login"
          class="text-primary font-medium hover:underline"
        >立即登录</ULink>
      </p>
    </div>

    <!-- 注册模式切换 -->
    <UTabs
      v-model="activeTab"
      :items="tabItems"
      color="primary"
      class="w-full"
      :ui="{ list: 'grid grid-cols-2' }"
      @change="captcha.refresh"
    />

    <!-- 模式 1: 邮箱注册 -->
    <div v-show="activeTab === 'email'">
      <UAuthForm
        :fields="emailFields"
        :schema="emailSchema"
        :submit="{ label: '注册', loading: emailLoading }"
        @submit="onEmailSubmit"
      >
        <!-- 验证码区域 -->
        <template #validation>
          <!-- 邮箱 -->
          <UFormField
            label="邮箱"
            name="email"
            required
            class="w-full"
          >
            <UInput
              v-model="emailValue"
              type="email"
              placeholder="请输入邮箱"
              icon="i-lucide-mail"
              class="w-full"
            />
          </UFormField>

          <!-- 邮件验证码 -->
          <UFormField
            label="邮件验证码"
            name="emailCode"
            required
          >
            <div class="flex gap-3 items-center">
              <UInput
                v-model="emailCode"
                placeholder="请输入邮件验证码"
                icon="i-lucide-mail-check"
                class="flex-1"
              />
              <UButton
                :loading="sendingEmail"
                :disabled="emailCountdown.remaining > 0 || sendingEmail"
                color="primary"
                variant="outline"
                class="min-w-[125px]"
                @click="sendEmailCode"
              >
                {{ emailCountdown.remaining > 0 ? `${emailCountdown.remaining}s 后重发` : '发送验证码' }}
              </UButton>
            </div>
          </UFormField>

          <!-- 图片验证码 -->
          <UFormField
            label="图形验证码"
            name="captcha"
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
        </template>
      </UAuthForm>
    </div>

    <!-- 模式 2: 短信注册 -->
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
              :disabled="phoneCountdown.remaining > 0 || sendingSms"
              :loading="sendingSms"
              variant="outline"
              color="neutral"
              class="min-w-[120px] justify-center"
              @click="handleSendSms"
            >
              {{ phoneCountdown.remaining > 0 ? `${phoneCountdown.remaining}s 后重发` : '获取验证码' }}
            </UButton>
          </div>
        </UFormField>

        <p class="text-xs text-gray-400">
          * 验证通过后将自动创建账号并直接登录
        </p>

        <!-- 提交按钮 -->
        <UButton
          type="submit"
          label="立即注册"
          block
          :loading="phoneLoading"
        />
      </form>
    </div>

    <!-- 第三方快捷注册 -->
    <div class="pt-2">
      <USeparator
        label="快捷注册"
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
