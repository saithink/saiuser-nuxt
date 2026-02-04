<script setup lang="ts">
import { useUserApi } from '@/api/user'
import type { LoginLog } from '@/types/user'

useHead({
  title: '登录日志'
})

const userApi = useUserApi()

// 表格列定义
const columns = [{
  accessorKey: 'create_time',
  header: '登录时间'
}, {
  accessorKey: 'platform_name',
  header: '登录方式'
}, {
  accessorKey: 'login_ip',
  header: 'IP地址'
}, {
  accessorKey: 'user_agent',
  header: '设备信息'
}, {
  accessorKey: 'login_result',
  header: '状态'
}]

// 数据状态
const logs = ref<LoginLog[]>([])
const loading = ref(false)
const page = ref(1)
const perPage = ref(10)
const total = ref(0)

// 获取登录日志
async function fetchLogs() {
  loading.value = true
  try {
    const res = await userApi.getLoginLogs({ page: page.value, limit: perPage.value })
    if (res.code === 200 && res.data) {
      const pageData = res.data
      logs.value = pageData.data || []
      total.value = pageData.total || 0
      page.value = pageData.current_page || 1
    }
  } catch (error) {
    console.error('获取登录日志失败:', error)
  } finally {
    loading.value = false
  }
}

// 页面加载时获取数据
onMounted(() => {
  fetchLogs()
})

// 监听页码变化
watch(page, () => {
  fetchLogs()
})

// 解析 User Agent 显示简短信息
function parseUserAgent(ua: string) {
  if (!ua) return '未知设备'
  if (ua.includes('Windows')) return 'Windows'
  if (ua.includes('Mac')) return 'macOS'
  if (ua.includes('iPhone')) return 'iPhone'
  if (ua.includes('Android')) return 'Android'
  if (ua.includes('Linux')) return 'Linux'
  return ua.slice(0, 30) + '...'
}
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-xl font-bold text-gray-900 dark:text-white">
          登录日志
        </h1>
        <p class="text-gray-500 dark:text-gray-400 text-sm mt-1">
          查看您的账号登录历史记录
        </p>
      </div>
      <UButton
        color="neutral"
        variant="outline"
        icon="i-lucide-refresh-cw"
        :loading="loading"
        @click="fetchLogs"
      >
        刷新
      </UButton>
    </div>

    <!-- Logs Table -->
    <UCard class="ring-1 ring-gray-100 dark:ring-gray-800">
      <div
        v-if="loading"
        class="flex items-center justify-center py-12"
      >
        <UIcon
          name="i-lucide-loader-2"
          class="w-6 h-6 text-gray-400 animate-spin"
        />
        <span class="ml-2 text-gray-500">加载中...</span>
      </div>

      <template v-else-if="logs.length > 0">
        <UTable
          :data="logs"
          :columns="columns"
        >
          <template #create_time-cell="{ row }">
            <div class="flex items-center gap-2">
              <UIcon
                name="i-lucide-clock"
                class="w-4 h-4 text-gray-400"
              />
              <span class="text-sm">{{ row.original.create_time || '-' }}</span>
            </div>
          </template>

          <template #login_ip-cell="{ row }">
            <div class="flex items-center gap-2">
              <span class="font-mono text-sm">{{ row.original.login_ip || '-' }}({{ row.original.login_location }})</span>
            </div>
          </template>

          <template #user_agent-cell="{ row }">
            <div class="flex items-center gap-2 max-w-xs">
              <UIcon
                name="i-lucide-monitor"
                class="w-4 h-4 text-gray-400 flex-shrink-0"
              />
              <span
                class="text-sm text-gray-600 dark:text-gray-400 truncate"
                :title="row.original.user_agent"
              >
                {{ parseUserAgent(row.original.user_agent) }}
              </span>
            </div>
          </template>

          <template #login_result-cell="{ row }">
            <UBadge
              :color="row.original.login_result === 1 ? 'success' : 'error'"
              variant="subtle"
            >
              <div class="flex items-center gap-1">
                {{ row.original.login_result === 1 ? '成功' : '失败' }}
              </div>
            </UBadge>
          </template>
        </UTable>

        <div
          v-if="total > perPage"
          class="flex justify-end mt-4 pt-4 border-t border-gray-100 dark:border-gray-800"
        >
          <UPagination
            v-model:page="page"
            :total="total"
            :items-per-page="perPage"
          />
        </div>
      </template>

      <!-- Empty State -->
      <div
        v-else
        class="flex flex-col items-center justify-center py-12 text-center"
      >
        <div class="p-4 rounded-full bg-gray-100 dark:bg-gray-800 mb-4">
          <UIcon
            name="i-lucide-file-x"
            class="w-8 h-8 text-gray-400"
          />
        </div>
        <h3 class="text-gray-700 dark:text-gray-300 font-medium mb-1">
          暂无登录记录
        </h3>
        <p class="text-sm text-gray-500">
          您的登录历史将显示在这里
        </p>
      </div>
    </UCard>
  </div>
</template>
