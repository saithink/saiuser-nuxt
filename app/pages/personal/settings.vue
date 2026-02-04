<script setup lang="ts">
import type { UserInfo } from '@/types/user'
import { useUserApi } from '@/api/user'

useHead({
  title: '个人设置'
})

const toast = useToast()
const userApi = useUserApi()
const { user, fetchUserInfo, logout } = useUser()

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

// 监听用户数据变化
watch(user, () => {
  initFormData()
}, { immediate: true })

// 页面加载时获取用户信息
onMounted(async () => {
  await fetchUserInfo()
  initFormData()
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
    // 重置 input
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
      // 刷新用户信息
      await fetchUserInfo()
      // 更新原始数据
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

  // 长度评分
  if (password.length >= 6) score += 1
  if (password.length >= 8) score += 1
  if (password.length >= 12) score += 1

  // 包含小写字母
  if (/[a-z]/.test(password)) score += 1
  // 包含大写字母
  if (/[A-Z]/.test(password)) score += 1
  // 包含数字
  if (/[0-9]/.test(password)) score += 1
  // 包含特殊字符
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
  // 验证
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
      // 清空表单
      passwordForm.currentPassword = ''
      passwordForm.newPassword = ''
      passwordForm.confirmPassword = ''
      // 退出登录，跳转到登录页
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
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div>
      <h1 class="text-xl font-bold text-gray-800 dark:text-white">
        个人设置
      </h1>
      <p class="text-gray-400 text-sm mt-1">
        管理您的个人资料和账号安全
      </p>
    </div>

    <!-- Basic Info Section -->
    <UCard class="ring-1 ring-gray-100 dark:ring-gray-800">
      <template #header>
        <div class="flex items-center gap-2">
          <UIcon
            name="i-lucide-user"
            class="w-4 h-4 text-blue-400"
          />
          <span class="font-medium text-gray-700 dark:text-gray-300">基本信息</span>
        </div>
      </template>

      <div class="space-y-5">
        <!-- Avatar Row -->
        <div class="flex items-center gap-4">
          <label class="w-24 text-sm text-gray-600 dark:text-gray-400 text-right flex-shrink-0">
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
          <label class="w-24 text-sm text-gray-600 dark:text-gray-400 text-right flex-shrink-0">
            昵称
          </label>
          <UInput
            v-model="profileForm.nickname"
            placeholder="请输入昵称"
            class="max-w-sm"
          />
        </div>

        <!-- Email Row -->
        <div class="flex items-center gap-4">
          <label class="w-24 text-sm text-gray-600 dark:text-gray-400 text-right flex-shrink-0">
            邮箱
          </label>
          <UInput
            v-model="profileForm.email"
            placeholder="邮箱"
            disabled
            class="max-w-sm bg-gray-50 dark:bg-gray-800/50"
          />
          <span class="text-xs text-gray-400">不可修改</span>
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
            class="w-4 h-4 text-emerald-400"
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
</template>
