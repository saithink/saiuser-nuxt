<script setup lang="ts">
import type { UserInfo, AccountBindInfo } from '~/types/user'
import { useUserApi } from '~/api/user'
import { useAuthApi } from '~/api/auth'

useHead({
  title: '个人设置'
})

const toast = useToast()
const userApi = useUserApi()
const authApi = useAuthApi()
const { user, fetchUserInfo, logout } = useUser()
const { providers, start: startOAuth } = useOAuth()

// 表单数据
const profileForm = reactive({
  nickname: '',
  email: '',
  avatar: ''
})

// 原始数据用于重置
const originalData = ref<Partial<UserInfo>>({})

// 加载状态
const loading = ref(false)
const uploadingAvatar = ref(false)

// 账户绑定状态
const bindInfo = ref<AccountBindInfo | null>(null)
const bindLoading = ref(false)
const bindingType = ref<string | null>(null)

// 邮箱绑定弹窗
const emailModalOpen = ref(false)
const emailForm = reactive({
  email: '',
  code: ''
})
const emailLoading = ref(false)
const sendingEmail = ref(false)
const emailCountdown = useCountdown(60)

// 手机绑定弹窗
const mobileModalOpen = ref(false)
const mobileForm = reactive({
  mobile: '',
  code: ''
})
const mobileLoading = ref(false)
const sendingMobile = ref(false)
const mobileCountdown = useCountdown(60)
const mobileCaptcha = useCaptcha()

// 解绑确认弹窗
const unbindModal = reactive({
  open: false,
  type: '' as 'gitee' | 'github',
  loading: false
})

// 初始化表单数据
function initFormData() {
  if (user.value) {
    profileForm.nickname = user.value.nickname || ''
    profileForm.email = user.value.email || ''
    profileForm.avatar = user.value.avatar || ''
    // 保存原始数据
    originalData.value = { ...profileForm }
  }
}

// 获取账号绑定信息
async function fetchBindInfo() {
  bindLoading.value = true
  try {
    const res = await userApi.getBindInfo()
    if (res?.code === 200 && res.data) {
      bindInfo.value = res.data
    }
  } catch (err) {
    console.error('获取绑定信息失败:', err)
  } finally {
    bindLoading.value = false
  }
}

// 监听用户数据变化
watch(user, () => {
  initFormData()
}, { immediate: true })

// 页面加载时获取用户信息与绑定信息
onMounted(async () => {
  await fetchUserInfo()
  initFormData()
  await fetchBindInfo()
})

// 处理图片上传
async function handleAvatarUpload(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  // 验证文件类型
  if (!file.type.startsWith('image/')) {
    toast.add({
      title: '上传失败',
      description: '请选择图片文件',
      color: 'error',
      icon: 'i-lucide-x-circle'
    })
    return
  }

  // 验证文件大小 (最大 2MB)
  if (file.size > 2 * 1024 * 1024) {
    toast.add({
      title: '上传失败',
      description: '图片大小不能超过 2MB',
      color: 'error',
      icon: 'i-lucide-x-circle'
    })
    return
  }

  uploadingAvatar.value = true
  try {
    const res = await userApi.uploadImage(file)
    if (res.code === 200 && res.data?.url) {
      profileForm.avatar = res.data.url
      toast.add({
        title: '上传成功',
        description: '保存修改后生效',
        color: 'success',
        icon: 'i-lucide-check-circle'
      })
    } else {
      toast.add({
        title: '上传失败',
        description: res.message || '请稍后重试',
        color: 'error',
        icon: 'i-lucide-x-circle'
      })
    }
  } catch (error) {
    console.error('上传头像失败:', error)
    toast.add({
      title: '上传失败',
      description: '网络错误，请稍后重试',
      color: 'error',
      icon: 'i-lucide-x-circle'
    })
  } finally {
    uploadingAvatar.value = false
    input.value = ''
  }
}

// 触发文件选择
function triggerAvatarUpload() {
  const input = document.getElementById('avatar-upload') as HTMLInputElement
  input?.click()
}

// 重置表单
function resetForm() {
  Object.assign(profileForm, originalData.value)
  toast.add({
    title: '已重置',
    description: '表单已恢复到初始状态',
    color: 'info',
    icon: 'i-lucide-undo'
  })
}

// 保存修改
async function saveProfile() {
  loading.value = true
  try {
    const res = await userApi.updateProfile({
      nickname: profileForm.nickname,
      avatar: profileForm.avatar
    } as Partial<UserInfo>)

    if (res.code === 200) {
      toast.add({
        title: '保存成功',
        description: '个人资料已更新',
        color: 'success',
        icon: 'i-lucide-check-circle'
      })
      await fetchUserInfo()
      originalData.value = { ...profileForm }
    } else {
      toast.add({
        title: '保存失败',
        description: res.message || '请稍后重试',
        color: 'error',
        icon: 'i-lucide-x-circle'
      })
    }
  } catch (error) {
    console.error('保存资料失败:', error)
    toast.add({
      title: '保存失败',
      description: '网络错误，请稍后重试',
      color: 'error',
      icon: 'i-lucide-x-circle'
    })
  } finally {
    loading.value = false
  }
}

// 密码表单
const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const passwordLoading = ref(false)

// 密码强度计算
const passwordStrength = computed(() => {
  const password = passwordForm.newPassword
  if (!password) return { level: 0, text: '', color: '' }

  let score = 0
  if (password.length >= 6) score += 1
  if (password.length >= 8) score += 1
  if (password.length >= 12) score += 1
  if (/[a-z]/.test(password)) score += 1
  if (/[A-Z]/.test(password)) score += 1
  if (/[0-9]/.test(password)) score += 1
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score += 1

  if (score <= 2) {
    return { level: 1, text: '弱', color: 'bg-red-500' }
  } else if (score <= 4) {
    return { level: 2, text: '中', color: 'bg-yellow-500' }
  } else {
    return { level: 3, text: '强', color: 'bg-green-500' }
  }
})

// 更新密码
async function updatePassword() {
  if (!passwordForm.currentPassword) {
    toast.add({
      title: '请输入当前密码',
      color: 'warning',
      icon: 'i-lucide-alert-triangle'
    })
    return
  }

  if (!passwordForm.newPassword) {
    toast.add({
      title: '请输入新密码',
      color: 'warning',
      icon: 'i-lucide-alert-triangle'
    })
    return
  }

  if (passwordForm.newPassword.length < 6) {
    toast.add({
      title: '新密码长度不能少于6位',
      color: 'warning',
      icon: 'i-lucide-alert-triangle'
    })
    return
  }

  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    toast.add({
      title: '两次输入的密码不一致',
      color: 'warning',
      icon: 'i-lucide-alert-triangle'
    })
    return
  }

  passwordLoading.value = true
  try {
    const res = await userApi.updatePassword({
      old_password: passwordForm.currentPassword,
      password: passwordForm.newPassword,
      password_confirm: passwordForm.confirmPassword
    })

    if (res.code === 200) {
      toast.add({
        title: '密码已更新',
        description: '请使用新密码登录',
        color: 'success',
        icon: 'i-lucide-check-circle'
      })
      passwordForm.currentPassword = ''
      passwordForm.newPassword = ''
      passwordForm.confirmPassword = ''
      logout()
    } else {
      toast.add({
        title: '更新失败',
        description: res.message || '请检查当前密码是否正确',
        color: 'error',
        icon: 'i-lucide-x-circle'
      })
    }
  } catch (error) {
    console.error('更新密码失败:', error)
    toast.add({
      title: '更新失败',
      description: '网络错误，请稍后重试',
      color: 'error',
      icon: 'i-lucide-x-circle'
    })
  } finally {
    passwordLoading.value = false
  }
}

// 发起第三方平台绑定
async function handleBindThird(type: 'gitee' | 'github') {
  if (bindingType.value) return
  bindingType.value = type
  if (import.meta.client) {
    sessionStorage.setItem('oauth_bind_action', type)
  }
  const provider = providers.find(p => p.type === type)
  if (provider) {
    await startOAuth(provider)
  }
  bindingType.value = null
}

// 打开解绑弹窗
function openUnbindModal(type: 'gitee' | 'github') {
  unbindModal.type = type
  unbindModal.open = true
}

// 确认解绑第三方平台
async function handleUnbind() {
  unbindModal.loading = true
  try {
    const res = await userApi.unbindThird(unbindModal.type)
    if (res?.code === 200) {
      toast.add({
        title: '解绑成功',
        description: `已解除与 ${unbindModal.type === 'gitee' ? 'Gitee' : 'GitHub'} 账号的关联`,
        color: 'success',
        icon: 'i-lucide-check-circle'
      })
      unbindModal.open = false
      await fetchBindInfo()
    } else {
      toast.add({
        title: '解绑失败',
        description: res?.message || '请稍后重试',
        color: 'error',
        icon: 'i-lucide-x-circle'
      })
    }
  } catch (err: unknown) {
    toast.add({
      title: '解绑失败',
      description: err instanceof Error ? err.message : '请稍后重试',
      color: 'error',
      icon: 'i-lucide-x-circle'
    })
  } finally {
    unbindModal.loading = false
  }
}

// 打开绑定邮箱弹窗
function openEmailModal() {
  emailForm.email = ''
  emailForm.code = ''
  emailModalOpen.value = true
}

// 发送邮箱验证码
async function handleSendEmailCode() {
  if (!emailForm.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailForm.email)) {
    toast.add({
      title: '请输入有效的邮箱地址',
      color: 'warning',
      icon: 'i-lucide-alert-triangle'
    })
    return
  }
  sendingEmail.value = true
  try {
    const res = await authApi.sendEmail({ email: emailForm.email, type: 1 } as any)
    if (res?.code === 200) {
      toast.add({
        title: '验证码已发送',
        description: '请前往邮箱查收验证码（如未收到请检查垃圾箱）',
        color: 'success',
        icon: 'i-lucide-check-circle'
      })
      emailCountdown.start(60)
    } else {
      toast.add({
        title: '发送失败',
        description: res?.message || '请稍后重试',
        color: 'error',
        icon: 'i-lucide-x-circle'
      })
    }
  } catch (err: unknown) {
    toast.add({
      title: '发送失败',
      description: err instanceof Error ? err.message : '请稍后重试',
      color: 'error',
      icon: 'i-lucide-x-circle'
    })
  } finally {
    sendingEmail.value = false
  }
}

// 确认绑定邮箱
async function handleBindEmail() {
  if (!emailForm.email || !emailForm.code) {
    toast.add({
      title: '请填写邮箱和验证码',
      color: 'warning',
      icon: 'i-lucide-alert-triangle'
    })
    return
  }
  emailLoading.value = true
  try {
    const res = await userApi.bindEmail({ email: emailForm.email, code: emailForm.code })
    if (res?.code === 200) {
      toast.add({
        title: '绑定成功',
        description: '安全邮箱已成功绑定',
        color: 'success',
        icon: 'i-lucide-check-circle'
      })
      emailModalOpen.value = false
      await fetchUserInfo()
      await fetchBindInfo()
    } else {
      toast.add({
        title: '绑定失败',
        description: res?.message || '请检查验证码是否正确',
        color: 'error',
        icon: 'i-lucide-x-circle'
      })
    }
  } catch (err: unknown) {
    toast.add({
      title: '绑定失败',
      description: err instanceof Error ? err.message : '请稍后重试',
      color: 'error',
      icon: 'i-lucide-x-circle'
    })
  } finally {
    emailLoading.value = false
  }
}

// 邮箱脱敏展示
function maskEmail(email?: string) {
  if (!email) return ''
  const parts = email.split('@')
  if (parts.length !== 2) return email
  const name = parts[0] || ''
  const domain = parts[1] || ''
  if (name.length <= 2) return `${name}***@${domain}`
  return `${name.slice(0, 2)}***${name.slice(-1)}@${domain}`
}

// 打开绑定手机弹窗
function openMobileModal() {
  mobileForm.mobile = ''
  mobileForm.code = ''
  mobileCaptcha.refresh()
  mobileModalOpen.value = true
}

// 发送手机验证码
async function handleSendMobileCode() {
  if (!mobileForm.mobile || !/^1[3-9]\d{9}$/.test(mobileForm.mobile)) {
    toast.add({
      title: '请输入有效的手机号码',
      description: '请填写11位大陆手机号码',
      color: 'warning',
      icon: 'i-lucide-alert-triangle'
    })
    return
  }
  if (!mobileCaptcha.isFilled()) {
    toast.add({
      title: '请输入图形验证码',
      description: '请先填写4位图形验证码以防刷',
      color: 'warning',
      icon: 'i-lucide-alert-triangle'
    })
    return
  }

  sendingMobile.value = true
  try {
    const res = await authApi.sendPhoneCode({
      mobile: mobileForm.mobile.trim(),
      code: mobileCaptcha.code.trim(),
      uuid: mobileCaptcha.uuid
    })
    if (res?.code === 200) {
      toast.add({
        title: '验证码已发送',
        description: '请查收手机短信验证码（开发环境若未配置网关可在后端日志或提示中查看）',
        color: 'success',
        icon: 'i-lucide-check-circle'
      })
      mobileCountdown.start(60)
    } else {
      toast.add({
        title: '发送失败',
        description: res?.message || '请稍后重试',
        color: 'error',
        icon: 'i-lucide-x-circle'
      })
      mobileCaptcha.refresh()
    }
  } catch (err: unknown) {
    toast.add({
      title: '发送失败',
      description: err instanceof Error ? err.message : '请稍后重试',
      color: 'error',
      icon: 'i-lucide-x-circle'
    })
    mobileCaptcha.refresh()
  } finally {
    sendingMobile.value = false
  }
}

// 确认绑定手机
async function handleBindMobile() {
  if (!mobileForm.mobile || !/^1[3-9]\d{9}$/.test(mobileForm.mobile)) {
    toast.add({
      title: '请输入有效的手机号码',
      color: 'warning',
      icon: 'i-lucide-alert-triangle'
    })
    return
  }
  if (!mobileForm.code) {
    toast.add({
      title: '请输入短信验证码',
      color: 'warning',
      icon: 'i-lucide-alert-triangle'
    })
    return
  }

  mobileLoading.value = true
  try {
    const res = await userApi.bindMobile({
      mobile: mobileForm.mobile.trim(),
      code: mobileForm.code.trim()
    })
    if (res?.code === 200) {
      toast.add({
        title: '绑定成功',
        description: '安全手机已成功绑定',
        color: 'success',
        icon: 'i-lucide-check-circle'
      })
      mobileModalOpen.value = false
      await fetchUserInfo()
      await fetchBindInfo()
    } else {
      toast.add({
        title: '绑定失败',
        description: res?.message || '请检查验证码是否正确',
        color: 'error',
        icon: 'i-lucide-x-circle'
      })
    }
  } catch (err: unknown) {
    toast.add({
      title: '绑定失败',
      description: err instanceof Error ? err.message : '请稍后重试',
      color: 'error',
      icon: 'i-lucide-x-circle'
    })
  } finally {
    mobileLoading.value = false
  }
}

// 手机号脱敏展示
function maskMobile(mobile?: string) {
  if (!mobile || mobile.length !== 11) return mobile || ''
  return `${mobile.slice(0, 3)}****${mobile.slice(7)}`
}
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div>
      <h1 class="text-xl font-bold text-gray-800 dark:text-white">
        个人设置
      </h1>
      <p class="text-gray-400 text-sm mt-1">
        管理您的个人资料、账号安全及第三方快捷关联
      </p>
    </div>

    <!-- 响应式分栏布局：左侧 2 列个人信息与安全，右侧 1 列账号绑定 -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      <!-- 左侧区域 (2 列) -->
      <div class="lg:col-span-2 space-y-6">
        <!-- Basic Info Section -->
        <UCard class="ring-1 ring-gray-100 dark:ring-gray-800">
          <template #header>
            <div class="flex items-center gap-2">
              <UIcon
                name="i-lucide-user"
                class="w-4 h-4 text-blue-500"
              />
              <span class="font-medium text-gray-700 dark:text-gray-300">基本信息</span>
            </div>
          </template>

          <div class="space-y-5">
            <!-- Avatar Row -->
            <div class="flex items-center gap-4">
              <label class="w-20 text-sm text-gray-600 dark:text-gray-400 text-right flex-shrink-0">
                头像
              </label>
              <div class="flex items-center gap-4">
                <div class="relative group">
                  <div
                    class="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 flex items-center justify-center overflow-hidden cursor-pointer transition-all hover:ring-2 hover:ring-blue-400"
                    @click="triggerAvatarUpload"
                  >
                    <template v-if="profileForm.avatar">
                      <img
                        :src="profileForm.avatar"
                        alt="Avatar"
                        class="w-full h-full object-cover"
                      >
                    </template>
                    <template v-else>
                      <UIcon
                        name="i-lucide-user"
                        class="w-6 h-6 text-gray-400"
                      />
                    </template>
                    <div class="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-full">
                      <UIcon
                        v-if="!uploadingAvatar"
                        name="i-lucide-camera"
                        class="w-5 h-5 text-white"
                      />
                      <UIcon
                        v-else
                        name="i-lucide-loader-2"
                        class="w-5 h-5 text-white animate-spin"
                      />
                    </div>
                  </div>
                  <input
                    id="avatar-upload"
                    type="file"
                    accept="image/*"
                    class="hidden"
                    @change="handleAvatarUpload"
                  >
                </div>
                <div class="text-xs text-gray-400">
                  点击头像更换，支持 JPG、PNG，不超过 2MB
                </div>
              </div>
            </div>

            <!-- Nickname Row -->
            <div class="flex items-center gap-4">
              <label class="w-20 text-sm text-gray-600 dark:text-gray-400 text-right flex-shrink-0">
                昵称
              </label>
              <UInput
                v-model="profileForm.nickname"
                placeholder="请输入昵称"
                class="max-w-sm"
              />
            </div>

            <!-- Email Display Row -->
            <div class="flex items-center gap-4">
              <label class="w-20 text-sm text-gray-600 dark:text-gray-400 text-right flex-shrink-0">
                账号
              </label>
              <div class="text-sm text-gray-700 dark:text-gray-300 font-mono">
                {{ user?.username }}
              </div>
            </div>
          </div>

          <template #footer>
            <div class="flex justify-end gap-2">
              <UButton
                color="neutral"
                variant="ghost"
                label="重置"
                size="sm"
                @click="resetForm"
              />
              <UButton
                color="primary"
                label="保存修改"
                size="sm"
                :loading="loading"
                @click="saveProfile"
              />
            </div>
          </template>
        </UCard>

        <!-- Security Section -->
        <UCard class="ring-1 ring-gray-100 dark:ring-gray-800">
          <template #header>
            <div class="flex items-center gap-2">
              <UIcon
                name="i-lucide-shield"
                class="w-4 h-4 text-emerald-500"
              />
              <span class="font-medium text-gray-700 dark:text-gray-300">账号安全</span>
            </div>
          </template>

          <div class="space-y-5">
            <!-- Current Password Row -->
            <div class="flex items-center gap-4">
              <label class="w-20 text-sm text-gray-500 text-right flex-shrink-0">当前密码</label>
              <UInput
                v-model="passwordForm.currentPassword"
                type="password"
                placeholder="请输入当前密码"
                class="max-w-xs"
              />
            </div>

            <!-- New Password Row -->
            <div class="space-y-2">
              <div class="flex items-center gap-4">
                <label class="w-20 text-sm text-gray-500 text-right flex-shrink-0">新密码</label>
                <UInput
                  v-model="passwordForm.newPassword"
                  type="password"
                  placeholder="请输入新密码（至少6位）"
                  class="max-w-xs"
                />
              </div>
              <!-- 密码强度指示器 -->
              <div
                v-if="passwordForm.newPassword"
                class="flex items-center gap-2 ml-24"
              >
                <div class="flex gap-1">
                  <div
                    class="w-12 h-1.5 rounded-full transition-colors"
                    :class="passwordStrength.level >= 1 ? passwordStrength.color : 'bg-gray-200 dark:bg-gray-700'"
                  />
                  <div
                    class="w-12 h-1.5 rounded-full transition-colors"
                    :class="passwordStrength.level >= 2 ? passwordStrength.color : 'bg-gray-200 dark:bg-gray-700'"
                  />
                  <div
                    class="w-12 h-1.5 rounded-full transition-colors"
                    :class="passwordStrength.level >= 3 ? passwordStrength.color : 'bg-gray-200 dark:bg-gray-700'"
                  />
                </div>
                <span
                  class="text-xs"
                  :class="{
                    'text-red-500': passwordStrength.level === 1,
                    'text-yellow-500': passwordStrength.level === 2,
                    'text-green-500': passwordStrength.level === 3
                  }"
                >
                  {{ passwordStrength.text }}
                </span>
              </div>
            </div>

            <!-- Confirm Password Row -->
            <div class="flex items-center gap-4">
              <label class="w-20 text-sm text-gray-500 text-right flex-shrink-0">确认密码</label>
              <UInput
                v-model="passwordForm.confirmPassword"
                type="password"
                placeholder="请再次输入新密码"
                class="max-w-xs"
              />
            </div>
          </div>

          <template #footer>
            <div class="flex justify-end">
              <UButton
                color="primary"
                label="更新密码"
                size="sm"
                :loading="passwordLoading"
                @click="updatePassword"
              />
            </div>
          </template>
        </UCard>
      </div>

      <!-- 右侧区域 (1 列)：账户绑定区域 -->
      <div class="lg:col-span-1 space-y-6">
        <UCard class="ring-1 ring-gray-100 dark:ring-gray-800">
          <template #header>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <UIcon
                  name="i-lucide-link-2"
                  class="w-4 h-4 text-primary"
                />
                <span class="font-medium text-gray-700 dark:text-gray-300">账户绑定</span>
              </div>
              <UIcon
                v-if="bindLoading"
                name="i-lucide-loader-2"
                class="w-4 h-4 text-gray-400 animate-spin"
              />
            </div>
          </template>

          <div class="divide-y divide-gray-100 dark:divide-gray-800">
            <!-- Gitee 绑定 -->
            <div class="py-4 first:pt-0 last:pb-0">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-3 min-w-0">
                  <div class="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900/40 flex items-center justify-center flex-shrink-0">
                    <UIcon
                      name="i-simple-icons-gitee"
                      class="w-5 h-5 text-[#C71D23]"
                    />
                  </div>
                  <div class="min-w-0">
                    <div class="flex items-center gap-2">
                      <span class="text-sm font-semibold text-gray-800 dark:text-gray-200">Gitee</span>
                      <UBadge
                        v-if="bindInfo?.gitee?.is_bind"
                        color="success"
                        variant="subtle"
                        size="xs"
                        label="已绑定"
                      />
                      <UBadge
                        v-else
                        color="neutral"
                        variant="subtle"
                        size="xs"
                        label="未绑定"
                      />
                    </div>
                    <p class="text-xs text-gray-400 truncate mt-0.5">
                      {{ bindInfo?.gitee?.is_bind ? `已关联 (绑定于 ${bindInfo.gitee.bind_time?.slice(0, 10) || '近期'})` : '绑定后可一键快捷登录' }}
                    </p>
                  </div>
                </div>

                <div>
                  <UButton
                    v-if="bindInfo?.gitee?.is_bind"
                    color="neutral"
                    variant="ghost"
                    size="xs"
                    label="解绑"
                    class="text-gray-400 hover:text-red-500"
                    @click="openUnbindModal('gitee')"
                  />
                  <UButton
                    v-else
                    color="primary"
                    variant="soft"
                    size="xs"
                    label="关联"
                    :loading="bindingType === 'gitee'"
                    @click="handleBindThird('gitee')"
                  />
                </div>
              </div>
            </div>

            <!-- GitHub 绑定 -->
            <div class="py-4 first:pt-0 last:pb-0">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-3 min-w-0">
                  <div class="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center justify-center flex-shrink-0">
                    <UIcon
                      name="i-simple-icons-github"
                      class="w-5 h-5 text-gray-900 dark:text-gray-100"
                    />
                  </div>
                  <div class="min-w-0">
                    <div class="flex items-center gap-2">
                      <span class="text-sm font-semibold text-gray-800 dark:text-gray-200">GitHub</span>
                      <UBadge
                        v-if="bindInfo?.github?.is_bind"
                        color="success"
                        variant="subtle"
                        size="xs"
                        label="已绑定"
                      />
                      <UBadge
                        v-else
                        color="neutral"
                        variant="subtle"
                        size="xs"
                        label="未绑定"
                      />
                    </div>
                    <p class="text-xs text-gray-400 truncate mt-0.5">
                      {{ bindInfo?.github?.is_bind ? `已关联 (绑定于 ${bindInfo.github.bind_time?.slice(0, 10) || '近期'})` : '绑定后可一键快捷登录' }}
                    </p>
                  </div>
                </div>

                <div>
                  <UButton
                    v-if="bindInfo?.github?.is_bind"
                    color="neutral"
                    variant="ghost"
                    size="xs"
                    label="解绑"
                    class="text-gray-400 hover:text-red-500"
                    @click="openUnbindModal('github')"
                  />
                  <UButton
                    v-else
                    color="primary"
                    variant="soft"
                    size="xs"
                    label="关联"
                    :loading="bindingType === 'github'"
                    @click="handleBindThird('github')"
                  />
                </div>
              </div>
            </div>

            <!-- 手机号绑定 -->
            <div class="py-4 first:pt-0 last:pb-0">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-3 min-w-0">
                  <div class="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40 flex items-center justify-center flex-shrink-0">
                    <UIcon
                      name="i-lucide-smartphone"
                      class="w-5 h-5 text-emerald-600 dark:text-emerald-400"
                    />
                  </div>
                  <div class="min-w-0">
                    <div class="flex items-center gap-2">
                      <span class="text-sm font-semibold text-gray-800 dark:text-gray-200">安全手机</span>
                      <UBadge
                        v-if="bindInfo?.mobile?.is_bind"
                        color="success"
                        variant="subtle"
                        size="xs"
                        label="已绑定"
                      />
                      <UBadge
                        v-else
                        color="warning"
                        variant="subtle"
                        size="xs"
                        label="未绑定"
                      />
                    </div>
                    <p class="text-xs text-gray-400 truncate mt-0.5 font-mono">
                      {{ bindInfo?.mobile?.is_bind ? maskMobile(bindInfo.mobile.mobile) : '用于验证码快捷登录及重要通知' }}
                    </p>
                  </div>
                </div>

                <div>
                  <UButton
                    v-if="bindInfo?.mobile?.is_bind"
                    color="neutral"
                    variant="soft"
                    size="xs"
                    label="更换"
                    @click="openMobileModal"
                  />
                  <UButton
                    v-else
                    color="primary"
                    variant="soft"
                    size="xs"
                    label="绑定"
                    @click="openMobileModal"
                  />
                </div>
              </div>
            </div>

            <!-- 邮箱绑定 -->
            <div class="py-4 first:pt-0 last:pb-0">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-3 min-w-0">
                  <div class="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/40 flex items-center justify-center flex-shrink-0">
                    <UIcon
                      name="i-lucide-mail"
                      class="w-5 h-5 text-blue-500"
                    />
                  </div>
                  <div class="min-w-0">
                    <div class="flex items-center gap-2">
                      <span class="text-sm font-semibold text-gray-800 dark:text-gray-200">安全邮箱</span>
                      <UBadge
                        v-if="bindInfo?.email?.is_bind"
                        color="success"
                        variant="subtle"
                        size="xs"
                        label="已绑定"
                      />
                      <UBadge
                        v-else
                        color="warning"
                        variant="subtle"
                        size="xs"
                        label="未绑定"
                      />
                    </div>
                    <p class="text-xs text-gray-400 truncate mt-0.5 font-mono">
                      {{ bindInfo?.email?.is_bind ? maskEmail(bindInfo.email.email) : '用于接收通知及找回密码' }}
                    </p>
                  </div>
                </div>

                <div>
                  <UButton
                    v-if="bindInfo?.email?.is_bind"
                    color="neutral"
                    variant="soft"
                    size="xs"
                    label="更换"
                    @click="openEmailModal"
                  />
                  <UButton
                    v-else
                    color="primary"
                    variant="soft"
                    size="xs"
                    label="绑定"
                    @click="openEmailModal"
                  />
                </div>
              </div>
            </div>
          </div>
        </UCard>
      </div>
    </div>

    <!-- 解绑第三方平台确认弹窗 -->
    <UModal v-model:open="unbindModal.open">
      <template #content>
        <div class="p-6 text-center space-y-4">
          <div class="w-12 h-12 rounded-full bg-amber-50 dark:bg-amber-950/30 text-amber-500 mx-auto flex items-center justify-center">
            <UIcon
              name="i-lucide-alert-triangle"
              class="w-6 h-6"
            />
          </div>
          <div>
            <h3 class="text-base font-semibold text-gray-800 dark:text-white">
              解除 {{ unbindModal.type === 'gitee' ? 'Gitee' : 'GitHub' }} 关联
            </h3>
            <p class="text-sm text-gray-400 mt-2">
              解除绑定后，您将无法再使用该 {{ unbindModal.type === 'gitee' ? 'Gitee' : 'GitHub' }} 账号一键快捷登录，是否确定解绑？
            </p>
          </div>
          <div class="flex justify-center gap-3 pt-2">
            <UButton
              color="neutral"
              variant="outline"
              label="取消"
              @click="unbindModal.open = false"
            />
            <UButton
              color="error"
              label="确认解绑"
              :loading="unbindModal.loading"
              @click="handleUnbind"
            />
          </div>
        </div>
      </template>
    </UModal>

    <!-- 绑定 / 更换邮箱弹窗 -->
    <UModal v-model:open="emailModalOpen">
      <template #content>
        <div class="p-6 space-y-5">
          <div class="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
            <h3 class="text-base font-semibold text-gray-800 dark:text-white flex items-center gap-2">
              <UIcon
                name="i-lucide-mail"
                class="w-5 h-5 text-blue-500"
              />
              {{ bindInfo?.email?.is_bind ? '更换安全邮箱' : '绑定安全邮箱' }}
            </h3>
            <UButton
              icon="i-lucide-x"
              color="neutral"
              variant="ghost"
              size="xs"
              @click="emailModalOpen = false"
            />
          </div>

          <div class="space-y-4">
            <div>
              <label class="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                新邮箱地址
              </label>
              <UInput
                v-model="emailForm.email"
                type="email"
                placeholder="请输入您的邮箱，如 user@example.com"
                icon="i-lucide-at-sign"
              />
            </div>

            <div>
              <label class="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                邮箱验证码
              </label>
              <div class="flex gap-2">
                <UInput
                  v-model="emailForm.code"
                  placeholder="请输入6位验证码"
                  icon="i-lucide-key-round"
                  class="flex-1"
                />
                <UButton
                  color="neutral"
                  variant="outline"
                  size="sm"
                  :disabled="emailCountdown.remaining > 0 || !emailForm.email"
                  :loading="sendingEmail"
                  @click="handleSendEmailCode"
                >
                  {{ emailCountdown.remaining > 0 ? `${emailCountdown.remaining}s 后重发` : '获取验证码' }}
                </UButton>
              </div>
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-2">
            <UButton
              color="neutral"
              variant="ghost"
              label="取消"
              @click="emailModalOpen = false"
            />
            <UButton
              color="primary"
              label="确认绑定"
              :loading="emailLoading"
              @click="handleBindEmail"
            />
          </div>
        </div>
      </template>
    </UModal>

    <!-- 绑定 / 更换手机号弹窗 -->
    <UModal v-model:open="mobileModalOpen">
      <template #content>
        <div class="p-6 space-y-5">
          <div class="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
            <h3 class="text-base font-semibold text-gray-800 dark:text-white flex items-center gap-2">
              <UIcon
                name="i-lucide-smartphone"
                class="w-5 h-5 text-emerald-500"
              />
              {{ bindInfo?.mobile?.is_bind ? '更换安全手机' : '绑定安全手机' }}
            </h3>
            <UButton
              icon="i-lucide-x"
              color="neutral"
              variant="ghost"
              size="xs"
              @click="mobileModalOpen = false"
            />
          </div>

          <div class="space-y-4">
            <div>
              <label class="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                新手机号码
              </label>
              <UInput
                v-model="mobileForm.mobile"
                type="tel"
                maxlength="11"
                placeholder="请输入11位大陆手机号"
                icon="i-lucide-phone"
              />
            </div>

            <div>
              <label class="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                图形验证码
              </label>
              <div class="flex gap-2">
                <UInput
                  v-model="mobileCaptcha.code"
                  maxlength="4"
                  placeholder="请输入图形验证码"
                  icon="i-lucide-shield-check"
                  class="flex-1"
                />
                <div
                  class="h-9 w-28 border border-gray-200 dark:border-gray-700 rounded-md overflow-hidden cursor-pointer flex-shrink-0 flex items-center justify-center bg-gray-50 dark:bg-gray-800"
                  title="点击刷新验证码"
                  @click="mobileCaptcha.refresh"
                >
                  <img
                    v-if="mobileCaptcha.image"
                    :src="mobileCaptcha.image"
                    alt="验证码"
                    class="h-full w-full object-cover"
                  >
                  <UIcon
                    v-else
                    name="i-lucide-loader-2"
                    class="w-4 h-4 text-gray-400 animate-spin"
                  />
                </div>
              </div>
            </div>

            <div>
              <label class="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                短信验证码
              </label>
              <div class="flex gap-2">
                <UInput
                  v-model="mobileForm.code"
                  maxlength="6"
                  placeholder="请输入6位短信验证码"
                  icon="i-lucide-key-round"
                  class="flex-1"
                />
                <UButton
                  color="neutral"
                  variant="outline"
                  size="sm"
                  :disabled="mobileCountdown.remaining > 0 || !mobileForm.mobile || !mobileCaptcha.isFilled()"
                  :loading="sendingMobile"
                  @click="handleSendMobileCode"
                >
                  {{ mobileCountdown.remaining > 0 ? `${mobileCountdown.remaining}s 后重发` : '获取验证码' }}
                </UButton>
              </div>
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-2">
            <UButton
              color="neutral"
              variant="ghost"
              label="取消"
              @click="mobileModalOpen = false"
            />
            <UButton
              color="primary"
              label="确认绑定"
              :loading="mobileLoading"
              @click="handleBindMobile"
            />
          </div>
        </div>
      </template>
    </UModal>
  </div>
</template>
