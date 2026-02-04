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

// 邮箱输入值（用于发送验证码）
const emailValue = ref('')

// 图片验证码相关状态
const captchaImage = ref('')
const captchaId = ref('')
const captchaLoading = ref(false)
const captchaCode = ref('')

// 邮件验证码相关状态
const emailCode = ref('')
const emailSending = ref(false)
const emailCountdown = ref(0)
let emailTimer: ReturnType<typeof setInterval> | null = null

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

// 发送邮件验证码
async function sendEmailCode() {
  // 验证邮箱格式
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailValue.value || !emailRegex.test(emailValue.value)) {
    toast.add({
      title: '请输入正确的邮箱',
      color: 'error'
    })
    return
  }

  emailSending.value = true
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
      // 开始倒计时
      emailCountdown.value = 60
      emailTimer = setInterval(() => {
        emailCountdown.value--
        if (emailCountdown.value <= 0) {
          if (emailTimer) clearInterval(emailTimer)
          emailTimer = null
        }
      }, 1000)
    } else {
      toast.add({
        title: '发送失败',
        description: res?.message || '请稍后重试',
        color: 'error'
      })
      refreshCaptcha()
    }
  } catch (err: unknown) {
    toast.add({
      title: '发送失败',
      description: err instanceof Error ? err.message : '请稍后重试',
      color: 'error'
    })
    refreshCaptcha()
  } finally {
    emailSending.value = false
  }
}

// 页面加载时获取验证码
onMounted(() => {
  refreshCaptcha()
})

// 页面卸载时清除定时器
onUnmounted(() => {
  if (emailTimer) clearInterval(emailTimer)
})

const fields = [{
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

const schema = z.object({
  name: z.string({ error: '请输入用户名' }).min(4, '用户名至少4位'),
  password: z.string({ error: '请输入密码' }).min(8, '密码至少8位')
})

type Schema = z.output<typeof schema>

async function onSubmit(payload: FormSubmitEvent<Schema>) {
  // 验证邮箱
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailValue.value || !emailRegex.test(emailValue.value)) {
    toast.add({
      title: '请输入正确的邮箱',
      color: 'error'
    })
    return
  }

  // 验证图片验证码
  if (!captchaCode.value || captchaCode.value.length < 4) {
    toast.add({
      title: '请输入图片验证码',
      color: 'error'
    })
    return
  }

  // 验证邮件验证码
  if (!emailCode.value || emailCode.value.length < 4) {
    toast.add({
      title: '请输入邮件验证码',
      color: 'error'
    })
    return
  }

  loading.value = true
  try {
    const res = await authApi.register({
      username: payload.data.name,
      password: payload.data.password,
      email: emailValue.value,
      code: captchaCode.value,
      uuid: captchaId.value,
      email_code: emailCode.value
    })

    if (res?.code === 200) {
      toast.add({
        title: '注册成功',
        description: '欢迎加入！',
        color: 'success'
      })
      navigateTo('/login')
    } else {
      toast.add({
        title: '注册失败',
        description: res?.message || '请稍后重试',
        color: 'error'
      })
      refreshCaptcha()
    }
  } catch (err: unknown) {
    toast.add({
      title: '注册失败',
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
    title="创建账户"
    icon="i-lucide-user-plus"
    :submit="{ label: '注册', loading }"
    @submit="onSubmit"
  >
    <template #description>
      已有账号？ <ULink
        to="/login"
        class="text-primary font-medium"
      >登录</ULink>
    </template>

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
            :loading="emailSending"
            :disabled="emailCountdown > 0 || emailSending"
            color="primary"
            variant="outline"
            class="min-w-[125px]"
            @click="sendEmailCode"
          >
            {{ emailCountdown > 0 ? `${emailCountdown}s 后重发` : '发送验证码' }}
          </UButton>
        </div>
      </UFormField>

      <!-- 图片验证码 -->
      <UFormField
        label="图片验证码"
        name="captcha"
        required
      >
        <div class="flex gap-3 items-center">
          <UInput
            v-model="captchaCode"
            placeholder="请输入图片验证码"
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
