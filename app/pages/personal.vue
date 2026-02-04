<script setup lang="ts">
useHead({
  title: '用户中心'
})

const route = useRoute()
const toast = useToast()
const { user, fetchUserInfo, logout, getToken } = useUser()

// 页面加载时检查登录状态并获取用户信息
onMounted(async () => {
  // 检查是否有 token
  if (!getToken()) {
    toast.add({
      title: '请先登录',
      description: '您需要登录后才能访问用户中心',
      color: 'warning',
      icon: 'i-lucide-alert-triangle'
    })
    navigateTo('/login')
    return
  }

  // 获取用户信息
  await fetchUserInfo()
})

const links = [{
  label: '用户中心',
  icon: 'i-lucide-layout-dashboard',
  to: '/personal'
}, {
  label: '充值中心',
  icon: 'i-lucide-wallet',
  to: '/personal/recharge'
}, {
  label: '我的账单',
  icon: 'i-lucide-receipt',
  to: '/personal/bills'
}, {
  label: '登录日志',
  icon: 'i-lucide-user-check',
  to: '/personal/login-logs'
}, {
  label: '个人设置',
  icon: 'i-lucide-settings',
  to: '/personal/settings'
}]

// 退出登录确认弹窗
const showLogoutModal = ref(false)

function handleLogout() {
  showLogoutModal.value = false
  logout()
}

// 判断菜单项是否激活 - 使用精确匹配逻辑
const isActive = (linkTo: string) => {
  const currentPath = route.path
  // 对于 /personal 首页，需要精确匹配
  if (linkTo === '/personal') {
    return currentPath === '/personal' || currentPath === '/personal/'
  }
  // 对于其他页面，使用前缀匹配
  return currentPath.startsWith(linkTo)
}
</script>

<template>
  <div>
    <UContainer class="py-8">
      <div class="flex flex-col lg:flex-row gap-8 items-start">
        <!-- Sidebar -->
        <aside class="w-full lg:w-64 flex-shrink-0">
          <div class="sticky top-20">
            <UCard class="ring-1 ring-gray-100 dark:ring-gray-800">
              <template #header>
                <div class="flex flex-col items-center py-5 bg-gradient-to-b from-primary-50/80 to-transparent dark:from-primary-950/30 dark:to-transparent -mx-6 -mt-6">
                  <div class="relative">
                    <UAvatar
                      :src="user?.avatar || 'https://avatars.githubusercontent.com/u/739984?v=4'"
                      size="xl"
                      alt="User"
                      class="ring-4 ring-white dark:ring-gray-900 shadow-lg"
                    />
                    <div class="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full ring-2 ring-white dark:ring-gray-900 animate-pulse" />
                  </div>
                  <h3 class="mt-4 font-bold text-gray-900 dark:text-white text-lg">
                    {{ user?.username || '未登录' }}
                  </h3>
                  <p class="text-xs text-gray-500 dark:text-gray-400 font-medium mt-0.5">
                    {{ user?.email || '' }}
                  </p>
                </div>
              </template>

              <nav class="space-y-1">
                <NuxtLink
                  v-for="link in links"
                  :key="link.to"
                  :to="link.to"
                  class="group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200"
                  :class="[
                    isActive(link.to)
                      ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800/50'
                  ]"
                >
                  <UIcon
                    :name="link.icon"
                    class="w-5 h-5 flex-shrink-0 transition-transform duration-200 group-hover:scale-105"
                    :class="isActive(link.to) ? 'text-blue-500' : 'text-gray-400 dark:text-gray-500 group-hover:text-gray-600 dark:group-hover:text-gray-300'"
                  />
                  <span>{{ link.label }}</span>
                  <div
                    v-if="isActive(link.to)"
                    class="w-1 h-4 ml-auto rounded-full bg-blue-400"
                  />
                </NuxtLink>
              </nav>

              <template #footer>
                <UButton
                  label="退出登录"
                  icon="i-lucide-log-out"
                  variant="ghost"
                  color="neutral"
                  block
                  size="xs"
                  class="opacity-70 hover:opacity-100 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/10"
                  @click="showLogoutModal = true"
                />
              </template>
            </UCard>
          </div>
        </aside>

        <!-- Main Content -->
        <div class="flex-1 min-w-0">
          <NuxtPage />
        </div>
      </div>
    </UContainer>

    <!-- 退出登录确认弹窗 -->
    <UModal v-model:open="showLogoutModal">
      <template #content>
        <div class="p-6 text-center">
          <UIcon
            name="i-lucide-log-out"
            class="w-12 h-12 mx-auto text-orange-500 mb-4"
          />
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            确认退出登录？
          </h3>
          <p class="text-sm text-gray-500 dark:text-gray-400 mb-6">
            退出后需要重新登录才能访问用户中心
          </p>
          <div class="flex gap-3 justify-center">
            <UButton
              label="取消"
              color="neutral"
              variant="outline"
              @click="showLogoutModal = false"
            />
            <UButton
              label="确认退出"
              color="error"
              @click="handleLogout"
            />
          </div>
        </div>
      </template>
    </UModal>
  </div>
</template>
