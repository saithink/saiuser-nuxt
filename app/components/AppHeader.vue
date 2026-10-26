<script setup lang="ts">
const { isLoggedIn, user, logout, fetchUserInfo, getToken, clearCache } = useUser()
const toast = useToast()

// 清除缓存
async function handleClearCache() {
  try {
    await clearCache()
    toast.add({
      title: '清除缓存成功',
      icon: 'i-lucide-check-circle',
      color: 'success'
    })
  } catch {
    toast.add({
      title: '清除缓存失败',
      icon: 'i-lucide-x-circle',
      color: 'error'
    })
  }
}

// 组件挂载时，如果有 token 但没有用户信息，则获取用户信息
onMounted(() => {
  if (getToken() && !user.value) {
    fetchUserInfo()
  }
})
const items = computed(() => [{
  label: '首页',
  to: '/'
}, {
  label: '新闻',
  to: '/article'
}, {
  label: '价格',
  to: '/pricing'
}, {
  label: '演示',
  to: '/demo'
}, {
  label: '更新',
  to: '/changelog'
}])

// 移动端用户菜单项
// 既有跳转项(to)，也有纯操作项(onClick)。此前统一按 NuxtLink 渲染，
// 导致「清除缓存」拿到 undefined 的 to，既不会触发回调，还产生重复 key。
interface MobileMenuItem {
  label: string
  icon: string
  to?: string
  onClick?: () => void | Promise<void>
}

const mobileMenuItems: MobileMenuItem[] = [
  { label: '用户中心', icon: 'i-lucide-layout-dashboard', to: '/personal' },
  { label: '个人设置', icon: 'i-lucide-settings', to: '/personal/settings' },
  { label: '清除缓存', icon: 'i-lucide-trash-2', onClick: handleClearCache }
]

// 用户下拉菜单项
const userMenuItems = computed(() => [[
  {
    label: '用户中心',
    icon: 'i-lucide-layout-dashboard',
    to: '/personal'
  },
  {
    label: '个人设置',
    icon: 'i-lucide-settings',
    to: '/personal/settings'
  }
], [
  {
    label: '清除缓存',
    icon: 'i-lucide-trash-2',
    onSelect: handleClearCache
  }
], [
  {
    label: '退出登录',
    icon: 'i-lucide-log-out',
    onSelect: logout
  }
]])
</script>

<template>
  <UHeader>
    <template #left>
      <NuxtLink to="/">
        <AppLogo class="w-auto h-6 shrink-0" />
      </NuxtLink>
      <TemplateMenu />
    </template>

    <UNavigationMenu
      :items="items"
      variant="link"
    />

    <template #right>
      <UColorModeButton />

      <!-- 未登录状态 -->
      <template v-if="!isLoggedIn">
        <UButton
          icon="i-lucide-log-in"
          color="neutral"
          variant="ghost"
          to="/login"
          class="lg:hidden"
        />

        <UButton
          label="登录"
          color="neutral"
          variant="outline"
          to="/login"
          class="hidden lg:inline-flex"
        />

        <UButton
          label="注册"
          color="neutral"
          trailing-icon="i-lucide-arrow-right"
          class="hidden lg:inline-flex"
          to="/signup"
        />
      </template>

      <!-- 已登录状态 -->
      <template v-else>
        <UDropdownMenu :items="userMenuItems">
          <UButton
            color="neutral"
            variant="ghost"
            class="flex items-center gap-2"
          >
            <UAvatar
              :src="user?.avatar"
              :alt="user?.nickname"
              size="xs"
              icon="i-lucide-user"
            />
            <span class="hidden lg:inline font-medium">{{ user?.username }}</span>
            <UIcon
              name="i-lucide-chevron-down"
              class="w-4 h-4 text-gray-400"
            />
          </UButton>
        </UDropdownMenu>
      </template>
    </template>

    <template #body>
      <UNavigationMenu
        :items="items"
        orientation="vertical"
        class="-mx-2.5"
      />

      <USeparator class="my-6" />

      <!-- 移动端菜单：未登录状态 -->
      <template v-if="!isLoggedIn">
        <UButton
          label="登录"
          color="neutral"
          variant="subtle"
          to="/login"
          block
          class="mb-3"
        />
        <UButton
          label="注册"
          color="neutral"
          to="/signup"
          block
        />
      </template>

      <!-- 移动端菜单：已登录状态 -->
      <template v-else>
        <div class="flex items-center gap-3 px-2.5 py-3 mb-3">
          <UAvatar
            :src="user?.avatar"
            :alt="user?.username"
            size="sm"
            icon="i-lucide-user"
          />
          <div>
            <div class="font-medium text-gray-900 dark:text-white">
              {{ user?.username }}
            </div>
            <div class="text-sm text-gray-500">
              {{ user?.email }}
            </div>
          </div>
        </div>

        <USeparator class="my-3" />

        <div class="space-y-1">
          <template
            v-for="item in mobileMenuItems"
            :key="item.label"
          >
            <UButton
              v-if="item.onClick"
              :label="item.label"
              :icon="item.icon"
              color="neutral"
              variant="ghost"
              block
              class="justify-start px-2.5"
              @click="item.onClick"
            />
            <NuxtLink
              v-else
              :to="item.to"
              class="flex items-center gap-3 px-2.5 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <UIcon
                :name="item.icon"
                class="w-5 h-5 text-gray-500"
              />
              <span class="text-gray-700 dark:text-gray-200">{{ item.label }}</span>
            </NuxtLink>
          </template>
        </div>

        <USeparator class="my-3" />

        <UButton
          label="退出登录"
          icon="i-lucide-log-out"
          color="error"
          variant="soft"
          block
          @click="logout"
        />
      </template>
    </template>
  </UHeader>
</template>
