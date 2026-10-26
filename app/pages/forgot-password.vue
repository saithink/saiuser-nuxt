<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import { useAuthApi } from '~/api/auth'

// UAuthForm 表单字段（对齐 @nuxt/ui 的 AuthFormField 输入类字段）
interface AuthFormFieldItem {
  name: string
  type: 'hidden' | 'password'
  label?: string
  placeholder?: string
  required?: boolean
}

// 步骤2 表单数据；步骤1 的输入框通过 #validation 插槽手动绑定，不参与表单字段
interface ForgotPasswordFormData {
  password?: string
  passwordConfirm?: string
}

definePageMeta({
  layout: 'auth'
})

useSeoMeta({
  title: '重置密码',
  description: '通过邮箱重置您的密码'
})

const toast = useToast()
const authApi = useAuthApi()

// 当前步骤：1-验证身份，2-重置密码
const step = ref(1)

// 表单状态
const formState = reactive({
  email: '',
  password: '',
  passwordConfirm: ''
})

// 图片验证码与邮件验证码倒计时由 composable 统一管理
const captcha = useCaptcha()
const countdown = useCountdown(60)
const emailCode = ref('')
const emailSending = ref(false)

// 提交状态
const loading = ref(false)

// 发送邮件验证码
async function sendEmailCode() {
  // 验证邮箱格式
  if (formState.email) {
    formState.email = formState.email.trim()
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!formState.email || !emailRegex.test(formState.email)) {
    toast.add({
      title: '请输入正确的邮箱',
      color: 'error'
    })
    return
  }

  // 验证图片验证码
  if (!captcha.isFilled()) {
    toast.add({
      title: '请先输入图片验证码',
      color: 'error'
    })
    return
  }

  emailSending.value = true
  try {
    const res = await authApi.sendForgotEmail({
      email: formState.email,
      code: captcha.code,
      uuid: captcha.uuid,
      type: 'forget'
    })

    if (res?.code === 200) {
      toast.add({
        title: '发送成功',
        description: '验证码已发送到您的邮箱',
        color: 'success'
      })
      countdown.start()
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
    emailSending.value = false
  }
}

// 页面加载时获取验证码
onMounted(() => {
  captcha.refresh()
})

// 根据步骤动态生成 fields
const fields = computed<AuthFormFieldItem[]>(() => {
  if (step.value === 1) {
    return [{
      name: '_dummy',
      type: 'hidden',
      label: '',
      required: false
    }]
  } else {
    return [{
      name: 'password',
      label: '新密码',
      type: 'password',
      placeholder: '请输入新密码',
      required: true
    }, {
      name: 'passwordConfirm',
      label: '确认密码',
      type: 'password',
      placeholder: '请再次输入新密码',
      required: true
    }]
  }
})

// 表单校验规则
// 步骤1 不渲染密码输入框，因此密码字段设为可选，仅在步骤2 做强校验；
// 这样整个表单只用一个 schema，避免 UAuthForm 的 schema 联合类型导致提交事件无法推断
const schema = computed(() => z.object({
  password: z.string().optional(),
  passwordConfirm: z.string().optional()
}).superRefine((data, ctx) => {
  if (step.value !== 2) {
    return
  }
  if (!data.password) {
    ctx.addIssue({ code: 'custom', path: ['password'], message: '请输入密码' })
  } else if (data.password.length < 6) {
    ctx.addIssue({ code: 'custom', path: ['password'], message: '密码至少6位' })
  }
  if (!data.passwordConfirm) {
    ctx.addIssue({ code: 'custom', path: ['passwordConfirm'], message: '请再次输入密码' })
  }
  if (data.password && data.passwordConfirm && data.password !== data.passwordConfirm) {
    ctx.addIssue({ code: 'custom', path: ['passwordConfirm'], message: '两次输入的密码不一致' })
  }
}))

async function onSubmit(payload: FormSubmitEvent<ForgotPasswordFormData>) {
  if (step.value === 1) {
    // 步骤1：验证身份
    if (formState.email) {
      formState.email = formState.email.trim()
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!formState.email || !emailRegex.test(formState.email)) {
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

    // 这里可以添加一个简单的验证，或者直接假设用户填了码就可以下一步
    // 实际验证会在 resetPassword 接口中进行
    step.value = 2
  } else {
    // 步骤2：重置密码
    loading.value = true
    try {
      const res = await authApi.resetPassword({
        email: formState.email,
        password: payload.data.password || '',
        password_confirm: payload.data.passwordConfirm || '',
        email_code: emailCode.value
      })

      if (res?.code === 200) {
        toast.add({
          title: '重置成功',
          description: '密码已重置，请使用新密码登录',
          color: 'success'
        })
        navigateTo('/login')
      } else {
        toast.add({
          title: '重置失败',
          description: res?.message || '请稍后重试',
          color: 'error'
        })
        if (res?.message?.includes('验证码')) {
          step.value = 1
          captcha.refresh()
        }
      }
    } catch (err: unknown) {
      toast.add({
        title: '重置失败',
        description: err instanceof Error ? err.message : '网络错误，请稍后重试',
        color: 'error'
      })
      captcha.refresh() // 发生错误刷新验证码
    } finally {
      loading.value = false
    }
  }
}

const submitButton = computed(() => {
  return {
    label: step.value === 1 ? '下一步' : '重置密码',
    loading: loading.value
  }
})
</script>

<template>
  <UAuthForm
    :fields="fields"
    :schema="schema"
    :title="step === 1 ? '重置密码' : '设置新密码'"
    icon="i-lucide-key-round"
    :submit="submitButton"
    @submit="onSubmit"
  >
    <template #description>
      <div v-if="step === 1">
        想起密码了？ <ULink
          to="/login"
          class="text-primary font-medium"
        >返回登录</ULink>
      </div>
      <div v-else>
        正在为 <span class="font-bold text-gray-900 dark:text-gray-100">{{ formState.email }}</span> 重置密码
      </div>
    </template>

    <!-- 验证码区域 -->
    <template #validation>
      <div v-if="step === 1">
        <!-- 邮箱 -->
        <UFormField
          label="邮箱"
          name="email"
          required
          class="w-full"
        >
          <UInput
            v-model="formState.email"
            type="email"
            placeholder="请输入邮箱"
            icon="i-lucide-mail"
            class="w-full"
          />
        </UFormField>
        <!-- 邮件验证码 -->
        <UFormField
          class="mt-4"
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
              :disabled="countdown.remaining > 0 || emailSending"
              color="primary"
              variant="outline"
              class="min-w-[125px]"
              @click="sendEmailCode"
            >
              {{ countdown.remaining > 0 ? `${countdown.remaining}s 后重发` : '发送验证码' }}
            </UButton>
          </div>
        </UFormField>

        <!-- 图片验证码 -->
        <UFormField
          class="mt-4"
          label="图片验证码"
          name="captcha"
          required
        >
          <div class="flex gap-3 items-center">
            <UInput
              v-model="captcha.code"
              placeholder="请输入图片验证码"
              icon="i-lucide-shield-check"
              class="flex-1"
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
      </div>
    </template>
  </UAuthForm>
</template>
